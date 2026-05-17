import { BaseAnimationTask } from '../AnimationTask';
import { getCardElement } from '../cardFlipRegistry';

interface DamageFlashTaskOptions {
    sourceEventId: string;
    isCritical: boolean;
    challengerId: string;
    challengedId: string;
    durationMs?: number;
}

/**
 * Plays a shake + red-flash animation on both challenger and challenged card elements.
 * Uses the Web Animations API so it composes cleanly with any in-flight FLIP transforms.
 */
export class DamageFlashTask extends BaseAnimationTask {
    private readonly challengerId: string;
    private readonly challengedId: string;
    private readonly durationMs: number;
    private liveAnimations: Animation[] = [];

    constructor(opts: DamageFlashTaskOptions) {
        super('damage-flash', opts.isCritical, opts.sourceEventId);
        this.challengerId = opts.challengerId;
        this.challengedId = opts.challengedId;
        this.durationMs = opts.durationMs ?? 400;
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        const challengerEl = getCardElement(this.challengerId);
        const challengedEl = getCardElement(this.challengedId);

        const targets = ([challengerEl, challengedEl] as (HTMLElement | null)[]).filter(
            (el): el is HTMLElement => el !== null,
        );

        if (targets.length === 0) {
            this.status = 'completed';
            return;
        }

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        const shakeKeyframes: Keyframe[] = [
            { transform: 'translate(0, 0)',    filter: 'brightness(1)',                                               offset: 0    },
            { transform: 'translate(-5px, 0)', filter: 'brightness(2) sepia(1) saturate(6) hue-rotate(-30deg)',      offset: 0.15 },
            { transform: 'translate(5px, 0)',  filter: 'brightness(2) sepia(1) saturate(6) hue-rotate(-30deg)',      offset: 0.35 },
            { transform: 'translate(-3px, 0)', filter: 'brightness(1.5) sepia(1) saturate(4) hue-rotate(-30deg)',    offset: 0.55 },
            { transform: 'translate(3px, 0)',  filter: 'brightness(1.2)',                                             offset: 0.75 },
            { transform: 'translate(0, 0)',    filter: 'brightness(1)',                                               offset: 1    },
        ];

        const animations = targets.map((el) =>
            el.animate(shakeKeyframes, {
                duration,
                easing: 'ease-out',
                fill: 'none',
            }),
        );

        this.liveAnimations = animations;

        try {
            await Promise.all(animations.map((a) => a.finished));
        } catch {
            // cancelled — fine
        }

        this.liveAnimations = [];
        this.status = 'completed';
    }

    override speedUp(factor: number): void {
        for (const anim of this.liveAnimations) {
            anim.updatePlaybackRate(factor);
        }
    }

    override completeImmediately(): void {
        for (const anim of this.liveAnimations) {
            anim.finish();
        }
        this.liveAnimations = [];
        this.finalState();
        this.status = 'completed';
    }

    override cancel(): void {
        for (const anim of this.liveAnimations) {
            anim.cancel();
        }
        this.liveAnimations = [];
        this.finalState();
        this.status = 'cancelled';
    }

    finalState(): void {
        const challengerEl = getCardElement(this.challengerId);
        const challengedEl = getCardElement(this.challengedId);
        ([challengerEl, challengedEl] as (HTMLElement | null)[]).forEach((el) => {
            if (el) el.getAnimations().forEach((a) => a.cancel());
        });
    }
}

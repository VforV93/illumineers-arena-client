import { BaseAnimationTask } from '../AnimationTask';
import { consumePreLeaveRect, getCardElement } from '../cardFlipRegistry';
import { getZoneRect, zoneKey } from '../zoneRegistry';

type SourceType =
    | { type: 'card' }
    | { type: 'zone'; zone: 'deck' | 'hand' | 'inkwell' | 'discard'; playerId: string };

interface MoveCardTaskOptions {
    cardId: string;
    sourceEventId: string;
    isCritical: boolean;
    source: SourceType;
    durationMs?: number;
    easing?: string;
}

export class MoveCardTask extends BaseAnimationTask {
    private readonly cardId: string;
    private readonly source: SourceType;
    private readonly durationMs: number;
    private readonly easing: string;
    private liveAnimation: Animation | null = null;

    constructor(opts: MoveCardTaskOptions) {
        super('move-card', opts.isCritical, opts.sourceEventId);
        this.cardId = opts.cardId;
        this.source = opts.source;
        this.durationMs = opts.durationMs ?? 320;
        this.easing = opts.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)';
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        const el = getCardElement(this.cardId);
        if (!el) {
            this.status = 'completed';
            return;
        }

        // Resolve the "from" rect depending on source type
        let fromRect: DOMRect | null = null;
        if (this.source.type === 'card') {
            fromRect = consumePreLeaveRect(this.cardId);
        } else {
            fromRect = getZoneRect(zoneKey(this.source.zone, this.source.playerId));
        }

        if (!fromRect) {
            // No prior position known — skip animation, card just appears
            this.status = 'completed';
            return;
        }

        const toRect = el.getBoundingClientRect();
        const deltaX = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
        const deltaY = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);

        // Threshold: skip if movement is sub-pixel
        if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) {
            this.status = 'completed';
            return;
        }

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        // FLIP: animate from old position (inverted delta) to identity
        this.liveAnimation = el.animate(
            [
                { transform: `translate(${deltaX}px, ${deltaY}px)`, offset: 0 },
                { transform: 'translate(0, 0)', offset: 1 },
            ],
            {
                duration,
                easing: this.easing,
                // fill: 'none' — React owns the final position; no forwards fill needed
                fill: 'none',
            },
        );

        try {
            await this.liveAnimation.finished;
        } catch {
            // Animation was cancelled — that's fine
        }

        this.liveAnimation = null;
        this.status = 'completed';
    }

    override speedUp(factor: number): void {
        if (this.liveAnimation) {
            this.liveAnimation.updatePlaybackRate(factor);
        }
    }

    override completeImmediately(): void {
        if (this.liveAnimation) {
            this.liveAnimation.finish();
            this.liveAnimation = null;
        }
        this.finalState();
        this.status = 'completed';
    }

    override cancel(): void {
        if (this.liveAnimation) {
            this.liveAnimation.cancel();
            this.liveAnimation = null;
        }
        this.finalState();
        this.status = 'cancelled';
    }

    finalState(): void {
        const el = getCardElement(this.cardId);
        if (el) {
            // Cancel any lingering FLIP transform so React's layout is clean
            el.getAnimations().forEach((a) => a.cancel());
        }
    }
}

import { BaseAnimationTask } from '../AnimationTask';
import { getCardElement } from '../cardFlipRegistry';
import { getZoneRect, zoneKey } from '../zoneRegistry';

interface BanishToDiscardTaskOptions {
    sourceEventId: string;
    isCritical: boolean;
    cardId: string;
    controllerId: string;
    durationMs?: number;
}

/**
 * Animates a banished card flying from its current position to the discard pile.
 * Clones the live card DOM element so the animation reflects the actual card face.
 * Hides the original element during the animation; cleans up in finalState.
 */
export class BanishToDiscardTask extends BaseAnimationTask {
    private readonly cardId: string;
    private readonly controllerId: string;
    private readonly durationMs: number;
    private liveAnimation: Animation | null = null;
    private ghostEl: HTMLElement | null = null;
    private hiddenEl: HTMLElement | null = null;

    constructor(opts: BanishToDiscardTaskOptions) {
        super('banish-to-discard', opts.isCritical, opts.sourceEventId);
        this.cardId = opts.cardId;
        this.controllerId = opts.controllerId;
        this.durationMs = opts.durationMs ?? 600;
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        const liveEl = getCardElement(this.cardId);

        if (!liveEl) {
            // Card element is already gone — nothing to animate
            this.status = 'completed';
            return;
        }

        const sourceRect = liveEl.getBoundingClientRect();
        liveEl.style.opacity = '0';
        // Collapse out of layout flow immediately — the clone in the overlay provides the visual.
        // The fading layer will remove the element from the DOM after its own timeout.
        liveEl.style.transition = 'none';
        liveEl.style.width = '0';
        liveEl.style.minWidth = '0';
        liveEl.style.flex = '0 0 0';
        liveEl.style.overflow = 'hidden';
        liveEl.style.padding = '0';
        liveEl.style.margin = '0';
        this.hiddenEl = liveEl;

        const discardRect = getZoneRect(zoneKey('discard', this.controllerId));

        if (!discardRect) {
            this.finalState();
            this.status = 'completed';
            return;
        }

        const overlay = document.getElementById('anim-overlay');
        if (!overlay) {
            this.finalState();
            this.status = 'completed';
            return;
        }

        // Scale wrapper to fit inside the discard zone
        const discardCardH = discardRect.height;
        const discardCardW = discardCardH / 1.4;
        const scale = Math.min(
            discardCardW / sourceRect.width,
            discardCardH / sourceRect.height,
            1,
        );

        // Translation from source position to discard zone center
        const toX =
            discardRect.left +
            discardRect.width / 2 -
            (sourceRect.width * scale) / 2 -
            sourceRect.left;
        const toY =
            discardRect.top +
            discardRect.height / 2 -
            (sourceRect.height * scale) / 2 -
            sourceRect.top;

        // Clone the live card element so we animate the real card face
        const clone = liveEl.cloneNode(true) as HTMLElement;
        clone.style.pointerEvents = 'none';

        // Wrapper is positioned at the exact screen coords of the source card
        const wrapper = document.createElement('div');
        wrapper.style.cssText = [
            'position:fixed',
            `left:${sourceRect.left}px`,
            `top:${sourceRect.top}px`,
            `width:${sourceRect.width}px`,
            `height:${sourceRect.height}px`,
            'pointer-events:none',
            'will-change:transform,opacity',
            'overflow:visible',
        ].join(';');

        wrapper.appendChild(clone);
        overlay.appendChild(wrapper);
        this.ghostEl = wrapper;

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        this.liveAnimation = wrapper.animate(
            [
                { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: '1' },
                {
                    transform: `translate(${toX}px, ${toY}px) rotate(15deg) scale(${scale})`,
                    opacity: '0',
                },
            ],
            {
                duration,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                fill: 'forwards',
            },
        );

        try {
            await this.liveAnimation.finished;
        } catch {
            // Animation was cancelled — that's fine
        }

        this.finalState();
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
        if (this.ghostEl?.parentNode) {
            this.ghostEl.parentNode.removeChild(this.ghostEl);
        }
        this.ghostEl = null;
        this.liveAnimation = null;
        // Do not restore opacity — fading layer will remove the element naturally
        this.hiddenEl = null;
    }
}

import { BaseAnimationTask } from '../AnimationTask';
import { getCardElement, consumePreLeaveRect } from '../cardFlipRegistry';
import { getZoneRect, zoneKey } from '../zoneRegistry';

interface BanishToDiscardTaskOptions {
    sourceEventId: string;
    isCritical: boolean;
    cardId: string;
    cardFaceUrl: string;
    controllerId: string;
    durationMs?: number;
}

/**
 * Animates a banished card flying from its current position to the discard pile.
 * Prefers the live card element as the source; falls back to the pre-leave rect.
 * Hides the live element during the animation, then restores it in finalState.
 */
export class BanishToDiscardTask extends BaseAnimationTask {
    private readonly cardId: string;
    private readonly cardFaceUrl: string;
    private readonly controllerId: string;
    private readonly durationMs: number;
    private liveAnimation: Animation | null = null;
    private ghostEl: HTMLElement | null = null;
    private hiddenEl: HTMLElement | null = null;

    constructor(opts: BanishToDiscardTaskOptions) {
        super('banish-to-discard', opts.isCritical, opts.sourceEventId);
        this.cardId = opts.cardId;
        this.cardFaceUrl = opts.cardFaceUrl;
        this.controllerId = opts.controllerId;
        this.durationMs = opts.durationMs ?? 600;
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        // Resolve source rect — prefer the live element
        let sourceRect: DOMRect | null = null;
        const liveEl = getCardElement(this.cardId);
        if (liveEl) {
            sourceRect = liveEl.getBoundingClientRect();
            liveEl.style.opacity = '0';
            this.hiddenEl = liveEl;
        } else {
            sourceRect = consumePreLeaveRect(this.cardId);
        }

        const discardRect = getZoneRect(zoneKey('discard', this.controllerId));

        if (!sourceRect || !discardRect) {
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

        // Standard TCG card dimensions — match source card proportions
        const cardH = sourceRect.height;
        const cardW = sourceRect.width;

        const fromX = sourceRect.left;
        const fromY = sourceRect.top;

        // Scale ghost to fit inside the discard zone
        const scale = Math.min(
            (discardRect.height / 1.4) / cardW,
            discardRect.height / cardH,
            1,
        );

        // Target: center of discard zone, accounting for scaled ghost size
        const scaledW = cardW * scale;
        const scaledH = cardH * scale;
        const targetCenterX = discardRect.left + discardRect.width / 2;
        const targetCenterY = discardRect.top + discardRect.height / 2;
        const toX = targetCenterX - scaledW / 2 - fromX;
        const toY = targetCenterY - scaledH / 2 - fromY;

        // Build ghost element
        const ghost = document.createElement('div');
        ghost.style.cssText = [
            'position:fixed',
            `width:${cardW}px`,
            `height:${cardH}px`,
            'border-radius:6px',
            `background-image:url(${this.cardFaceUrl})`,
            'background-size:cover',
            'background-position:center',
            'pointer-events:none',
            'will-change:transform,opacity',
            `left:${fromX}px`,
            `top:${fromY}px`,
        ].join(';');

        overlay.appendChild(ghost);
        this.ghostEl = ghost;

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        this.liveAnimation = ghost.animate(
            [
                { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: '1' },
                { transform: `translate(${toX}px, ${toY}px) rotate(15deg) scale(${scale})`, opacity: '0' },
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

        if (this.hiddenEl) {
            this.hiddenEl.style.opacity = '';
            this.hiddenEl = null;
        }
    }
}

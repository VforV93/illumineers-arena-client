import { BaseAnimationTask } from '../AnimationTask';
import { consumePreLeaveClone } from '../cardFlipRegistry';
import { getZoneRect, zoneKey } from '../zoneRegistry';

interface InkCardTaskOptions {
    sourceEventId: string;
    isCritical: boolean;
    cardId: string;
    playerId: string;
    cardbackUrl: string;
    durationMs?: number;
}

/**
 * Animates a card being inked, flying from its last known position in hand to
 * the inkwell zone with a translate + rotate + fade.
 *
 * Falls back to a hand-zone ghost when the pre-leave clone registry has been
 * cleared (e.g. after an HMR module reset) so the animation never silently skips.
 * Uses only 2D transforms — no rotateY — to avoid the zero-width collapse that
 * occurs without an explicit perspective parent.
 */
export class InkCardTask extends BaseAnimationTask {
    private readonly cardId: string;
    private readonly playerId: string;
    private readonly cardbackUrl: string;
    private readonly durationMs: number;
    private liveAnimation: Animation | null = null;
    private ghostEl: HTMLElement | null = null;

    constructor(opts: InkCardTaskOptions) {
        super('ink-card', opts.isCritical, opts.sourceEventId);
        this.cardId = opts.cardId;
        this.playerId = opts.playerId;
        this.cardbackUrl = opts.cardbackUrl;
        this.durationMs = opts.durationMs ?? 420;
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        const inkwellRect = getZoneRect(zoneKey('inkwell', this.playerId));
        if (!inkwellRect) {
            this.status = 'completed';
            return;
        }

        const overlay = document.getElementById('anim-overlay');
        if (!overlay) {
            this.status = 'completed';
            return;
        }

        let sourceLeft: number;
        let sourceTop: number;
        let sourceWidth: number;
        let sourceHeight: number;
        let ghostContent: HTMLElement;

        const preLeave = consumePreLeaveClone(this.cardId);
        if (preLeave) {
            sourceLeft = preLeave.rect.left;
            sourceTop = preLeave.rect.top;
            sourceWidth = preLeave.rect.width;
            sourceHeight = preLeave.rect.height;
            preLeave.clone.style.pointerEvents = 'none';
            ghostContent = preLeave.clone;
        } else {
            // Fall back to a card-back ghost centred on the hand zone
            const handRect = getZoneRect(zoneKey('hand', this.playerId));
            if (!handRect) {
                this.status = 'completed';
                return;
            }
            sourceHeight = Math.round(handRect.height * 0.7);
            sourceWidth = Math.round(sourceHeight / 1.4);
            sourceLeft = handRect.left + handRect.width / 2 - sourceWidth / 2;
            sourceTop = handRect.top + handRect.height / 2 - sourceHeight / 2;

            const fallback = document.createElement('div');
            fallback.style.cssText = [
                `width:${sourceWidth}px`,
                `height:${sourceHeight}px`,
                'border-radius:6px',
                `background-image:url(${this.cardbackUrl})`,
                'background-size:cover',
                'background-position:center',
                'pointer-events:none',
            ].join(';');
            ghostContent = fallback;
        }

        // Wrapper positioned at the card's last known (or estimated) screen coordinates
        const wrapper = document.createElement('div');
        wrapper.style.cssText = [
            'position:fixed',
            `left:${sourceLeft}px`,
            `top:${sourceTop}px`,
            `width:${sourceWidth}px`,
            `height:${sourceHeight}px`,
            'pointer-events:none',
            'will-change:transform,opacity',
            'overflow:visible',
        ].join(';');

        wrapper.appendChild(ghostContent);
        overlay.appendChild(wrapper);
        this.ghostEl = wrapper;

        // Scale to fit inkwell zone
        const inkCardH = inkwellRect.height;
        const inkCardW = inkCardH / 1.4;
        const scale = Math.min(inkCardW / sourceWidth, inkCardH / sourceHeight, 1);
        const toX = inkwellRect.left + inkwellRect.width / 2 - (sourceWidth * scale) / 2 - sourceLeft;
        const toY = inkwellRect.top + inkwellRect.height / 2 - (sourceHeight * scale) / 2 - sourceTop;

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        this.liveAnimation = wrapper.animate(
            [
                { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: '1', offset: 0 },
                { transform: `translate(${toX}px,${toY}px) rotate(-15deg) scale(${scale})`, opacity: '0', offset: 1 },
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
            // cancelled — fine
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
    }
}

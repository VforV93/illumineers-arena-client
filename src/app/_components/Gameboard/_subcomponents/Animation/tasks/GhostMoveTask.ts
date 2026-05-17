import { BaseAnimationTask } from '../AnimationTask';
import { getZoneRect, zoneKey } from '../zoneRegistry';

interface GhostMoveTaskOptions {
    sourceEventId: string;
    isCritical: boolean;
    playerId: string;
    cardbackUrl: string;
    durationMs?: number;
    easing?: string;
}

/**
 * Animates a temporary ghost card-back element from the deck zone to the hand zone.
 * Used for opponent draws where the card UUID is hidden (undefined in the snapshot).
 */
export class GhostMoveTask extends BaseAnimationTask {
    private readonly playerId: string;
    private readonly cardbackUrl: string;
    private readonly durationMs: number;
    private readonly easing: string;
    private liveAnimation: Animation | null = null;
    private ghostEl: HTMLElement | null = null;

    constructor(opts: GhostMoveTaskOptions) {
        super('ghost-move', opts.isCritical, opts.sourceEventId);
        this.playerId = opts.playerId;
        this.cardbackUrl = opts.cardbackUrl;
        this.durationMs = opts.durationMs ?? 340;
        this.easing = opts.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)';
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        const deckRect = getZoneRect(zoneKey('deck', this.playerId));
        const handRect = getZoneRect(zoneKey('hand', this.playerId));

        if (!deckRect || !handRect) {
            this.status = 'completed';
            return;
        }

        const overlay = document.getElementById('anim-overlay');
        if (!overlay) {
            this.status = 'completed';
            return;
        }

        // Standard TCG card aspect ratio — match DeckPile proportions
        const cardH = deckRect.height;
        const cardW = cardH / 1.4;

        const fromX = deckRect.left + deckRect.width / 2 - cardW / 2;
        const fromY = deckRect.top + deckRect.height / 2 - cardH / 2;
        const toX = handRect.left + handRect.width / 2 - cardW / 2;
        const toY = handRect.top + handRect.height / 2 - cardH / 2;
        const deltaX = toX - fromX;
        const deltaY = toY - fromY;

        // Build ghost element
        const ghost = document.createElement('div');
        ghost.style.cssText = [
            'position:fixed',
            `width:${cardW}px`,
            `height:${cardH}px`,
            'border-radius:6px',
            `background-image:url(${this.cardbackUrl})`,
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
                { transform: 'translate(0, 0)', opacity: '1', offset: 0 },
                { transform: `translate(${deltaX}px, ${deltaY}px)`, opacity: '0', offset: 1 },
            ],
            {
                duration,
                easing: this.easing,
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
    }
}

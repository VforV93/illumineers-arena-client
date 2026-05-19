import { BaseAnimationTask } from '../AnimationTask';
import { consumePreLeaveRect, getCardElement } from '../cardFlipRegistry';
import { getZoneRect, zoneKey } from '../zoneRegistry';
import { s3URLByCardId } from '@/app/_utils/s3Utils';
import { CardStyle } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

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
    /** When true, shows card back then flips to front mid-flight. Requires cardDefinitionId + cardbackUrl. */
    withFlip?: boolean;
    cardDefinitionId?: string;
    cardbackUrl?: string;
}

export class MoveCardTask extends BaseAnimationTask {
    private readonly cardId: string;
    private readonly source: SourceType;
    private readonly durationMs: number;
    private readonly easing: string;
    private readonly withFlip: boolean;
    private readonly cardDefinitionId: string | undefined;
    private readonly cardbackUrl: string | undefined;
    private liveAnimation: Animation | null = null;
    private flipAnimation: Animation | null = null;
    private ghostEl: HTMLElement | null = null;

    constructor(opts: MoveCardTaskOptions) {
        super('move-card', opts.isCritical, opts.sourceEventId);
        this.cardId = opts.cardId;
        this.source = opts.source;
        this.durationMs = opts.durationMs ?? 320;
        this.easing = opts.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)';
        this.withFlip = opts.withFlip ?? false;
        this.cardDefinitionId = opts.cardDefinitionId;
        this.cardbackUrl = opts.cardbackUrl;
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
            this.status = 'completed';
            return;
        }

        const toRect = el.getBoundingClientRect();
        const deltaX = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
        const deltaY = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);

        if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) {
            this.status = 'completed';
            return;
        }

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        if (this.withFlip && this.cardDefinitionId && this.cardbackUrl) {
            await this.playWithFlip(el, toRect, deltaX, deltaY, duration);
        } else {
            await this.playSimple(el, deltaX, deltaY, duration);
        }

        this.status = 'completed';
    }

    // ── Simple path: animate the real element directly (original behaviour) ──

    private async playSimple(
        el: HTMLElement,
        deltaX: number,
        deltaY: number,
        duration: number,
    ): Promise<void> {
        this.liveAnimation = el.animate(
            [
                { transform: `translate(${deltaX}px, ${deltaY}px)`, offset: 0 },
                { transform: 'translate(0, 0)', offset: 1 },
            ],
            { duration, easing: this.easing, fill: 'none' },
        );

        try {
            await this.liveAnimation.finished;
        } catch {
            // cancelled — fine
        }

        this.liveAnimation = null;
    }

    // ── Flip path: ghost overlay with CSS 3D back→front flip ─────────────────

    private async playWithFlip(
        el: HTMLElement,
        toRect: DOMRect,
        deltaX: number,
        deltaY: number,
        duration: number,
    ): Promise<void> {
        const overlay = document.getElementById('anim-overlay');
        if (!overlay) {
            // No overlay available — degrade to simple translate
            await this.playSimple(el, deltaX, deltaY, duration);
            return;
        }

        // Hide the real card while the ghost flies
        el.style.opacity = '0';

        const w = toRect.width;
        const h = toRect.height;

        // Ghost shell: positioned at the card's destination, provides perspective
        const ghost = document.createElement('div');
        ghost.style.cssText = [
            'position:fixed',
            `left:${toRect.left}px`,
            `top:${toRect.top}px`,
            `width:${w}px`,
            `height:${h}px`,
            'perspective:700px',
            'pointer-events:none',
            'will-change:transform',
            'box-shadow:0 6px 24px rgba(0,0,0,0.55)',
            'border-radius:6px',
        ].join(';');

        // Flipper: holds both faces and rotates in 3D
        const flipper = document.createElement('div');
        flipper.style.cssText = [
            'position:absolute',
            'inset:0',
            'transform-style:preserve-3d',
        ].join(';');

        // Back face — visible at the start of the animation
        const backFace = document.createElement('div');
        backFace.style.cssText = [
            'position:absolute',
            'inset:0',
            'backface-visibility:hidden',
            '-webkit-backface-visibility:hidden',
            'overflow:hidden',
            'border-radius:6px',
        ].join(';');
        const backImg = document.createElement('img');
        backImg.src = this.cardbackUrl!;
        backImg.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        backImg.draggable = false;
        backFace.appendChild(backImg);

        // Front face — pre-rotated 180° so it faces forward when the flipper reaches 180°
        const frontFace = document.createElement('div');
        frontFace.style.cssText = [
            'position:absolute',
            'inset:0',
            'backface-visibility:hidden',
            '-webkit-backface-visibility:hidden',
            'transform:rotateY(180deg)',
            'overflow:hidden',
            'border-radius:6px',
        ].join(';');
        const frontImg = document.createElement('img');
        frontImg.src = s3URLByCardId(this.cardDefinitionId!, CardStyle.Plain);
        frontImg.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        frontImg.draggable = false;
        frontFace.appendChild(frontImg);

        flipper.appendChild(backFace);
        flipper.appendChild(frontFace);
        ghost.appendChild(flipper);
        overlay.appendChild(ghost);
        this.ghostEl = ghost;

        // Translate: ghost flies from source zone coords to its resting position
        this.liveAnimation = ghost.animate(
            [
                { transform: `translate(${deltaX}px, ${deltaY}px)`, offset: 0 },
                { transform: 'translate(0, 0)', offset: 1 },
            ],
            { duration, easing: this.easing, fill: 'none' },
        );

        // Flip: rotateY 0° → 180° between offsets 0.4 and 0.75
        // (card is in mid-flight at 0.4; fully face-up and near destination at 0.75)
        this.flipAnimation = flipper.animate(
            [
                { transform: 'rotateY(0deg)', offset: 0 },
                { transform: 'rotateY(0deg)', offset: 0.4, easing: 'ease-in-out' },
                { transform: 'rotateY(180deg)', offset: 0.75 },
                { transform: 'rotateY(180deg)', offset: 1 },
            ],
            { duration, fill: 'none' },
        );

        try {
            await this.liveAnimation.finished;
        } catch {
            // cancelled — fine
        } finally {
            // Restore real card and remove ghost regardless of how we exited
            el.style.opacity = '';
            if (this.ghostEl?.parentNode) {
                this.ghostEl.parentNode.removeChild(this.ghostEl);
            }
            this.ghostEl = null;
            this.liveAnimation = null;
            this.flipAnimation = null;
        }
    }

    override speedUp(factor: number): void {
        this.liveAnimation?.updatePlaybackRate(factor);
        this.flipAnimation?.updatePlaybackRate(factor);
    }

    override completeImmediately(): void {
        if (this.liveAnimation) {
            this.liveAnimation.finish();
            this.liveAnimation = null;
        }
        if (this.flipAnimation) {
            this.flipAnimation.finish();
            this.flipAnimation = null;
        }
        this.finalState();
        this.status = 'completed';
    }

    override cancel(): void {
        if (this.liveAnimation) {
            this.liveAnimation.cancel();
            this.liveAnimation = null;
        }
        if (this.flipAnimation) {
            this.flipAnimation.cancel();
            this.flipAnimation = null;
        }
        this.finalState();
        this.status = 'cancelled';
    }

    finalState(): void {
        const el = getCardElement(this.cardId);
        if (el) {
            el.style.opacity = '';
            el.getAnimations().forEach((a) => a.cancel());
        }
        if (this.ghostEl?.parentNode) {
            this.ghostEl.parentNode.removeChild(this.ghostEl);
        }
        this.ghostEl = null;
    }
}

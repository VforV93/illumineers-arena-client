import { BaseAnimationTask } from '../AnimationTask';
import { getZoneRect, zoneKey } from '../zoneRegistry';
import { s3URLByCardId } from '@/app/_utils/s3Utils';
import { CardStyle } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

interface RevealCardTaskOptions {
    sourceEventId: string;
    isCritical: boolean;
    cardDefinitionId: string;
    controllerId: string;
    revealedFromZone: string;
    sourceCardName?: string | null;
    durationMs?: number;
}

/**
 * Shows a card face flying from its source zone to the right side of the screen,
 * holding briefly inside a frosted-dark panel, then fading out.
 *
 * The panel contains a text label ("Revealed from [Zone]" / "by [Card Name]")
 * above the card image, all wrapped in a single blurred dark background so the
 * content is legible even when the chat panel is open behind it.
 */
export class RevealCardTask extends BaseAnimationTask {
    private readonly cardDefinitionId: string;
    private readonly controllerId: string;
    private readonly revealedFromZone: string;
    private readonly sourceCardName: string | null;
    private readonly durationMs: number;
    private liveAnimation: Animation | null = null;
    private ghostEl: HTMLElement | null = null;

    constructor(opts: RevealCardTaskOptions) {
        super('reveal-card', opts.isCritical, opts.sourceEventId);
        this.cardDefinitionId = opts.cardDefinitionId;
        this.controllerId = opts.controllerId;
        this.revealedFromZone = opts.revealedFromZone;
        this.sourceCardName = opts.sourceCardName ?? null;
        this.durationMs = opts.durationMs ?? 2500;
    }

    async play(speedFactor = 1.0): Promise<void> {
        this.status = 'playing';

        const overlay = document.getElementById('anim-overlay');
        if (!overlay) {
            this.status = 'completed';
            return;
        }

        // Card display size
        const cardDisplayH = 220;
        const cardDisplayW = Math.round(cardDisplayH / 1.4);

        // Inner padding around text + card inside the frosted container
        const PAD = 12;

        // Text label area height (above the card, inside padding)
        const textAreaH = this.sourceCardName ? 50 : 30;

        // Total container dimensions
        const containerW = cardDisplayW + PAD * 2;
        const containerH = PAD + textAreaH + cardDisplayH + PAD;

        // Position: 12px from right edge, vertically centered
        const containerLeft = window.innerWidth - containerW - 12;
        const containerTop  = Math.round(window.innerHeight / 2 - containerH / 2);

        // Card center inside the container (used to compute fly-in delta from source zone)
        const cardCenterX = containerLeft + PAD + cardDisplayW / 2;
        const cardCenterY = containerTop  + PAD + textAreaH + cardDisplayH / 2;

        // Map backend zone names to registered zone keys
        const zoneNameMap: Record<string, string> = {
            deck: 'deck',
            hand: 'hand',
            discard: 'discard',
            inkwell: 'inkwell',
        };
        const mappedZone = (zoneNameMap[this.revealedFromZone] ?? 'deck') as 'deck' | 'hand' | 'inkwell' | 'discard';
        const sourceRect = getZoneRect(zoneKey(mappedZone, this.controllerId));

        // Initial translate offset so the card appears to fly from the source zone
        let startDeltaX = 0;
        let startDeltaY = 0;
        if (sourceRect) {
            startDeltaX = (sourceRect.left + sourceRect.width  / 2) - cardCenterX;
            startDeltaY = (sourceRect.top  + sourceRect.height / 2) - cardCenterY;
        }

        // ── Text label ───────────────────────────────────────────────────────
        const zoneLabel = this.revealedFromZone.charAt(0).toUpperCase() + this.revealedFromZone.slice(1);

        const textDiv = document.createElement('div');
        textDiv.style.cssText = [
            'text-align:center',
            `padding-bottom:${PAD}px`,
            'line-height:1.4',
            'pointer-events:none',
        ].join(';');

        const line1 = document.createElement('div');
        line1.textContent = `Revealed from ${zoneLabel}`;
        line1.style.cssText = [
            'font-size:13px',
            'font-weight:600',
            'color:#ffffff',
            'letter-spacing:0.3px',
        ].join(';');
        textDiv.appendChild(line1);

        if (this.sourceCardName) {
            const line2 = document.createElement('div');
            line2.textContent = `by ${this.sourceCardName}`;
            line2.style.cssText = [
                'font-size:11px',
                'font-weight:500',
                'color:rgba(255,255,255,0.8)',
                'margin-top:4px',
            ].join(';');
            textDiv.appendChild(line2);
        }

        // ── Card image ───────────────────────────────────────────────────────
        const img = document.createElement('img');
        img.src = s3URLByCardId(this.cardDefinitionId, CardStyle.Plain);
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:6px;display:block;';
        img.draggable = false;

        const cardWrapper = document.createElement('div');
        cardWrapper.style.cssText = [
            `width:${cardDisplayW}px`,
            `height:${cardDisplayH}px`,
            'border-radius:6px',
            'overflow:hidden',
        ].join(';');
        cardWrapper.appendChild(img);

        // ── Frosted container (animated) — wraps text + card ─────────────────
        // A single dark blurred panel makes both the label and the card image
        // readable regardless of what's rendered behind (chat, board, etc.).
        const container = document.createElement('div');
        container.style.cssText = [
            'position:fixed',
            `left:${containerLeft}px`,
            `top:${containerTop}px`,
            `width:${containerW}px`,
            `padding:${PAD}px`,
            'box-sizing:border-box',
            'background:rgba(10,10,10,0.72)',
            'backdrop-filter:blur(14px)',
            '-webkit-backdrop-filter:blur(14px)',
            'border-radius:14px',
            'border:1px solid rgba(255,255,255,0.08)',
            'box-shadow:0 8px 40px rgba(0,0,0,0.85)',
            'pointer-events:none',
            'will-change:transform,opacity',
            'z-index:1',
        ].join(';');

        container.appendChild(textDiv);
        container.appendChild(cardWrapper);
        overlay.appendChild(container);
        this.ghostEl = container;

        const duration = speedFactor === Infinity ? 0 : this.durationMs / speedFactor;

        // Three-phase animation:
        //   0–20%:  fly in from source zone (translate + scale up from 0.3), fade in
        //  20–80%:  hold at resting position, full size, fully opaque
        //  80–100%: fade out with slight scale-up
        this.liveAnimation = container.animate(
            [
                {
                    transform: `translate(${startDeltaX}px,${startDeltaY}px) scale(0.3)`,
                    opacity: '0',
                    offset: 0,
                },
                {
                    transform: 'translate(0,0) scale(1)',
                    opacity: '1',
                    offset: 0.2,
                },
                {
                    transform: 'translate(0,0) scale(1)',
                    opacity: '1',
                    offset: 0.8,
                },
                {
                    transform: 'translate(0,0) scale(1.03)',
                    opacity: '0',
                    offset: 1,
                },
            ],
            {
                duration,
                easing: 'ease-in-out',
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

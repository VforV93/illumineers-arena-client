import type { AnimationEvent } from './animationEvents';
import { NoOpAnimationTask } from './AnimationTask';
import type { IAnimationTask } from './AnimationTask';
import { MoveCardTask } from './tasks/MoveCardTask';
import { GhostMoveTask } from './tasks/GhostMoveTask';
import { DamageFlashTask } from './tasks/DamageFlashTask';
import { BanishToDiscardTask } from './tasks/BanishToDiscardTask';
import { InkCardTask } from './tasks/InkCardTask';
import { RevealCardTask } from './tasks/RevealCardTask';

export interface AnimationTaskFactoryOptions {
    /** The player ID of the local connected user (used to identify opponent events). */
    connectedPlayer: string;
    /** Full URL for the card-back image (used by ghost animations). */
    cardbackUrl: string;
}

/**
 * Maps an AnimationEvent to one or more AnimationTasks.
 *
 * Phase 2: PLAY_CARD, PLAY_ACTION → MoveCardTask (FLIP from pre-leave rect).
 *          DRAW_CARD (own) → MoveCardTask from deck zone.
 *          DRAW_CARD (opponent) → GhostMoveTask (card-back overlay from deck → hand).
 * Phase 3: INK_CARD → InkCardTask (pre-leave clone flies hand → inkwell zone).
 *          CHALLENGE_DAMAGE → DamageFlashTask (shake + red flash on both cards).
 */
export class AnimationTaskFactory {
    private readonly connectedPlayer: string;
    private readonly cardbackUrl: string;

    constructor(opts: AnimationTaskFactoryOptions) {
        this.connectedPlayer = opts.connectedPlayer;
        this.cardbackUrl = opts.cardbackUrl;
    }

    build(event: AnimationEvent): IAnimationTask[] {
        switch (event.type) {
            case 'PLAY_CARD':
                // Use the hand-zone rect as the animation source.
                // The per-card pre-leave position can be null when the registry was cleared
                // (HMR in dev) or when getBoundingClientRect() returned zeros on first mount
                // inside Framer Motion's motion.div.  The hand-zone is always registered by
                // HandZoneFanScroll and gives a reliable "card flew from hand" visual.
                return [new MoveCardTask({
                    cardId: event.payload.cardId,
                    sourceEventId: event.id,
                    isCritical: true,
                    source: { type: 'zone', zone: 'hand', playerId: event.payload.playerId },
                    durationMs: 520,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    withFlip: true,
                    cardDefinitionId: event.payload.cardDefinitionId,
                    cardbackUrl: this.cardbackUrl,
                })];

            case 'PLAY_ACTION':
                return [new MoveCardTask({
                    cardId: event.payload.cardId,
                    sourceEventId: event.id,
                    isCritical: true,
                    source: { type: 'card' },
                    durationMs: 480,
                    easing: 'ease-in',
                })];

            case 'DRAW_CARD': {
                const isOwnDraw = event.payload.playerId === this.connectedPlayer;
                if (isOwnDraw) {
                    return [new MoveCardTask({
                        cardId: event.payload.cardId,
                        sourceEventId: event.id,
                        isCritical: true,
                        source: { type: 'zone', zone: 'deck', playerId: event.payload.playerId },
                        durationMs: 340,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    })];
                }
                // Opponent draw — card UUID is hidden; use a ghost animation
                return [new GhostMoveTask({
                    sourceEventId: event.id,
                    isCritical: false,
                    playerId: event.payload.playerId,
                    cardbackUrl: this.cardbackUrl,
                    durationMs: 340,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                })];
            }

            case 'INK_CARD':
                return [new InkCardTask({
                    cardId: event.payload.cardId,
                    playerId: event.payload.playerId,
                    sourceEventId: event.id,
                    isCritical: true,
                    cardbackUrl: this.cardbackUrl,
                    durationMs: 420,
                })];

            case 'CHALLENGE_DAMAGE':
                return [new DamageFlashTask({
                    sourceEventId: event.id,
                    isCritical: false,
                    challengerId: event.payload.challengerId,
                    challengedId: event.payload.challengedId,
                    durationMs: 400,
                })];

            case 'BANISH_CARD':
                return [new BanishToDiscardTask({
                    cardId: event.payload.cardId,
                    controllerId: event.payload.controllerId,
                    sourceEventId: event.id,
                    isCritical: false,
                    durationMs: 600,
                })];

            case 'REVEAL_CARD':
                return [new RevealCardTask({
                    cardDefinitionId: event.payload.cardDefinitionId,
                    controllerId: event.payload.controllerId,
                    revealedFromZone: event.payload.revealedFromZone,
                    sourceCardName: event.payload.sourceCardName,
                    sourceEventId: event.id,
                    isCritical: false,
                    durationMs: 2500,
                })];

            default:
                return [new NoOpAnimationTask(event.type, event.id)];
        }
    }
}

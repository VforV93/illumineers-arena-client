import type { AnimationEvent } from './animationEvents';
import { NoOpAnimationTask } from './AnimationTask';
import type { IAnimationTask } from './AnimationTask';
import { MoveCardTask } from './tasks/MoveCardTask';
import { GhostMoveTask } from './tasks/GhostMoveTask';

export interface AnimationTaskFactoryOptions {
    /** The player ID of the local connected user (used to identify opponent events). */
    connectedPlayer: string;
    /** Full URL for the card-back image (used by ghost animations). */
    cardbackUrl: string;
}

/**
 * Maps an AnimationEvent to one or more AnimationTasks.
 * Phase 2: PLAY_CARD, PLAY_ACTION → MoveCardTask (FLIP from pre-leave rect).
 *          DRAW_CARD (own) → MoveCardTask from deck zone.
 *          DRAW_CARD (opponent) → GhostMoveTask (card-back overlay from deck → hand).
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
                return [new MoveCardTask({
                    cardId: event.payload.cardId,
                    sourceEventId: event.id,
                    isCritical: true,
                    source: { type: 'card' },
                    durationMs: 320,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                })];

            case 'PLAY_ACTION':
                return [new MoveCardTask({
                    cardId: event.payload.cardId,
                    sourceEventId: event.id,
                    isCritical: true,
                    source: { type: 'card' },
                    durationMs: 280,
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

            default:
                return [new NoOpAnimationTask(event.type, event.id)];
        }
    }
}

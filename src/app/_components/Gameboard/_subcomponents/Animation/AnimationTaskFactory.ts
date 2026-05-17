import type { AnimationEvent } from './animationEvents';
import { NoOpAnimationTask } from './AnimationTask';
import type { IAnimationTask } from './AnimationTask';

/**
 * Maps an AnimationEvent to one or more AnimationTasks.
 * Phase 1: all events map to NoOpAnimationTask.
 * Phase 2+: replace NoOp with real visual tasks per event type.
 */
export class AnimationTaskFactory {
    build(event: AnimationEvent): IAnimationTask[] {
        // Phase 1: all events → no-op stub
        // Phase 2 will add: case 'DRAW_CARD': return [new MoveCardTask(...)]; etc.
        return [new NoOpAnimationTask(event.type, event.id)];
    }
}

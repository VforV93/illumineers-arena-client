import type { AnimationEvent, RevealCardAnimationEvent } from './animationEvents';
import type { AnimationQueue } from './AnimationQueue';
import type { AnimationTaskFactory } from './AnimationTaskFactory';

export class SnapshotProcessor {
    private readonly processedIds = new Set<string>();
    private isFirstSnapshot = true;

    constructor(
        private readonly queue: AnimationQueue,
        private readonly factory: AnimationTaskFactory,
    ) {}

    /**
     * Call this whenever a new gamestate snapshot arrives.
     * @param snapshot - the raw gameState object from the socket (typed as unknown since gameState is `any`)
     */
    process(snapshot: unknown): void {
        const events = this.extractEvents(snapshot);

        if (this.isFirstSnapshot) {
            // Seed processed IDs without enqueuing — prevents animating
            // a full board state that existed before this session mounted.
            this.isFirstSnapshot = false;
            events.forEach((e) => this.processedIds.add(e.id));
            return;
        }

        const seenRevealedCardIds = new Set<string>();
        for (const event of events) {
            if (this.processedIds.has(event.id)) continue;
            this.processedIds.add(event.id);

            // Skip duplicate REVEAL_CARD for the same card in the same snapshot batch.
            // Cards like DaisyDuck emit two REVEAL_CARD events for the same card UUID
            // (one per player prompt); only the first should animate.
            if (event.type === 'REVEAL_CARD') {
                const cardId = (event as RevealCardAnimationEvent).payload.cardId;
                if (seenRevealedCardIds.has(cardId)) continue;
                seenRevealedCardIds.add(cardId);
            }

            const tasks = this.factory.build(event);
            tasks.forEach((task) => this.queue.enqueue(task));
        }
    }

    /** Reset when switching games — clears dedup set */
    reset(): void {
        this.processedIds.clear();
        this.isFirstSnapshot = true;
    }

    private extractEvents(snapshot: unknown): AnimationEvent[] {
        if (
            typeof snapshot !== 'object' ||
            snapshot === null
        ) return [];

        const s = snapshot as Record<string, unknown>;
        const props = s['clientUIProperties'];
        if (typeof props !== 'object' || props === null) return [];

        const events = (props as Record<string, unknown>)['animationEvents'];
        if (!Array.isArray(events)) return [];

        return events as AnimationEvent[];
    }
}

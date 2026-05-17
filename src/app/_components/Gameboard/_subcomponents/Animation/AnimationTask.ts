export type TaskStatus = 'pending' | 'playing' | 'completed' | 'cancelled';

export interface IAnimationTask {
    readonly id: string;
    readonly type: string;
    readonly isCritical: boolean;
    readonly sourceEventId: string;
    status: TaskStatus;
    play(speedFactor?: number): Promise<void>;
    completeImmediately(): void;
    speedUp(factor: number): void;
    cancel(): void;
    finalState(): void;
}

export abstract class BaseAnimationTask implements IAnimationTask {
    readonly id: string = crypto.randomUUID();
    status: TaskStatus = 'pending';

    constructor(
        readonly type: string,
        readonly isCritical: boolean,
        readonly sourceEventId: string,
    ) {}

    abstract play(speedFactor?: number): Promise<void>;
    abstract finalState(): void;

    completeImmediately(): void {
        this.finalState();
        this.status = 'completed';
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    speedUp(_factor: number): void {
        // subclasses override when they have a live animation handle
    }

    cancel(): void {
        this.finalState();
        this.status = 'cancelled';
    }
}

/**
 * Phase 1 placeholder. Resolves immediately without touching the DOM.
 * Every AnimationEvent maps to this until Phase 2 adds real visual tasks.
 */
export class NoOpAnimationTask extends BaseAnimationTask {
    constructor(eventType: string, sourceEventId: string) {
        super(`noop:${eventType}`, false, sourceEventId);
    }

    async play(_speedFactor = 1.0): Promise<void> {
        this.status = 'playing';
        // Intentionally instant — no DOM work in Phase 1
        this.status = 'completed';
    }

    finalState(): void {
        // No DOM state to commit
    }
}

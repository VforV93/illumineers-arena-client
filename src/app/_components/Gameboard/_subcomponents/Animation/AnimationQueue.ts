import type { IAnimationTask } from './AnimationTask';

type QueueState = 'idle' | 'playing' | 'fast-forward' | 'flushing';

export class AnimationQueue {
    private primaryLane: IAnimationTask[] = [];
    private currentTask: IAnimationTask | null = null;
    private state: QueueState = 'idle';
    private speedFactor = 1.0;

    private drainResolvers: Array<() => void> = [];

    enqueue(task: IAnimationTask): void {
        this.primaryLane.push(task);
        if (this.state === 'idle') {
            void this.advance();
        }
    }

    skipAll(): void {
        this.speedFactor = Infinity;
        this.state = 'flushing';
        this.currentTask?.completeImmediately();
        this.primaryLane.forEach((t) => t.completeImmediately());
        this.primaryLane = [];
        this.state = 'idle';
        this.speedFactor = 1.0;
        this.resolveDrainWaiters();
    }

    fastForward(factor: number): void {
        this.speedFactor = Math.max(1, factor);
        this.state = 'fast-forward';
        this.currentTask?.speedUp(this.speedFactor);
    }

    resetSpeed(): void {
        this.speedFactor = 1.0;
        this.state = this.currentTask ? 'playing' : 'idle';
    }

    flushNonCritical(): void {
        const retained: IAnimationTask[] = [];
        for (const task of this.primaryLane) {
            if (task.isCritical) {
                retained.push(task);
            } else {
                task.cancel();
            }
        }
        this.primaryLane = retained;
    }

    /** Resolves when the queue drains to empty. */
    waitForDrain(): Promise<void> {
        if (this.state === 'idle' && this.primaryLane.length === 0) {
            return Promise.resolve();
        }
        return new Promise<void>((resolve) => {
            this.drainResolvers.push(resolve);
        });
    }

    get pendingCount(): number {
        return this.primaryLane.length;
    }

    get currentState(): QueueState {
        return this.state;
    }

    private async advance(): Promise<void> {
        if (this.primaryLane.length === 0) {
            this.state = 'idle';
            this.currentTask = null;
            this.resolveDrainWaiters();
            return;
        }

        this.state = 'playing';
        this.currentTask = this.primaryLane.shift()!;

        try {
            await this.currentTask.play(this.speedFactor);
        } finally {
            this.currentTask = null;
            void this.advance();
        }
    }

    private resolveDrainWaiters(): void {
        const resolvers = this.drainResolvers.splice(0);
        resolvers.forEach((r) => r());
    }
}

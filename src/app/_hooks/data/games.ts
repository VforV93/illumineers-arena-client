// Game-related API helpers

export interface CreateBotGamePayload {
    user: object;
    deck: {
        deck: unknown;
        deckID?: string;
    };
    botOpponent: string;
}

export class BotGameApiError extends Error {
    constructor(
        message: string,
        public readonly title: string,
        public readonly errors: unknown,
        public readonly status: number,
    ) {
        super(message);
        this.name = 'BotGameApiError';
    }
}

export const createBotGame = async (payload: CreateBotGamePayload): Promise<void> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/create-bot-game`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include',
    });

    const result = await response.json();

    if (!response.ok) {
        if (response.status === 403 || response.status === 503) {
            throw new BotGameApiError(
                result.message || 'Game creation not allowed.',
                result.title || 'Game creation not allowed',
                result.message || 'Game creation not allowed.',
                response.status,
            );
        } else if (response.status === 400) {
            throw new BotGameApiError(
                'Deck Validation Error',
                'Deck Validation Error',
                result.errors || {},
                response.status,
            );
        } else {
            const message = result.message || 'Server error';
            throw new BotGameApiError(
                message,
                result.title || 'Error',
                message,
                response.status,
            );
        }
    }
};

export interface CreateDeepTroubleGamePayload {
    user: object;
    deck: {
        deck: unknown;
        deckID?: string;
    };
}

export const createDeepTroubleGame = async (payload: CreateDeepTroubleGamePayload): Promise<void> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/create-deep-trouble-game`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include',
    });

    const result = await response.json();

    if (!response.ok) {
        if (response.status === 403 || response.status === 503) {
            throw new BotGameApiError(
                result.message || 'Game creation not allowed.',
                result.title || 'Game creation not allowed',
                result.message || 'Game creation not allowed.',
                response.status,
            );
        } else if (response.status === 400) {
            throw new BotGameApiError(
                'Deck Validation Error',
                'Deck Validation Error',
                result.errors || {},
                response.status,
            );
        } else {
            const message = result.message || 'Server error';
            throw new BotGameApiError(
                message,
                result.title || 'Error',
                message,
                response.status,
            );
        }
    }
};

// All animation event types the backend can emit.
// Phase 1 instruments: PLAY_CARD, PLAY_ACTION, DRAW_CARD, CHALLENGE_DAMAGE, GAIN_LORE
// All other types are declared for type completeness but not yet emitted by the backend.

export type AnimationEventType =
    | 'PLAY_CARD'
    | 'PLAY_ACTION'
    | 'DRAW_CARD'
    | 'CHALLENGE_DAMAGE'
    | 'GAIN_LORE'
    | 'QUEST'
    | 'BANISH_CARD'
    | 'MOVE_CARD'
    | 'DEAL_DAMAGE'
    | 'PUT_DAMAGE_COUNTER'
    | 'REMOVE_DAMAGE'
    | 'INK_CARD'
    | 'REVEAL_CARD'
    | 'SHIFT_CHARACTER'
    | 'ABILITY_TRIGGERED'
    | 'TURN_START'
    | 'TURN_END'
    | 'GAME_OVER';

export interface AnimationEventBase {
    id: string;
    type: AnimationEventType;
    sequence: number;
}

export interface PlayCardAnimationEvent extends AnimationEventBase {
    type: 'PLAY_CARD';
    payload: {
        playerId: string;
        cardId: string;
        cardDefinitionId: string;
        inkPaid: number;
        cardType: string;
    };
}

export interface PlayActionAnimationEvent extends AnimationEventBase {
    type: 'PLAY_ACTION';
    payload: {
        playerId: string;
        cardId: string;
        cardDefinitionId: string;
        inkPaid: number;
        playedAsSong: boolean;
        singerCardId?: string;
    };
}

export interface DrawCardAnimationEvent extends AnimationEventBase {
    type: 'DRAW_CARD';
    payload: {
        playerId: string;
        cardId: string;
        remainingDeckSize: number;
    };
}

export interface ChallengeDamageAnimationEvent extends AnimationEventBase {
    type: 'CHALLENGE_DAMAGE';
    payload: {
        challengerId: string;
        challengedId: string;
        actualDamageToChallenger: number;
        actualDamageToChallenged: number;
        resistAppliedToChallenger: number;
        resistAppliedToChallenged: number;
    };
}

export interface GainLoreAnimationEvent extends AnimationEventBase {
    type: 'GAIN_LORE';
    payload: {
        playerId: string;
        amount: number;
        sourceCardId: string;
        newTotal: number;
    };
}

export interface InkCardAnimationEvent extends AnimationEventBase {
    type: 'INK_CARD';
    payload: {
        playerId: string;
        cardId: string;
    };
}

export interface BanishCardAnimationEvent extends AnimationEventBase {
    type: 'BANISH_CARD';
    payload: {
        cardId: string;
        cardDefinitionId: string;
        controllerId: string;
    };
}

export interface RevealCardAnimationEvent extends AnimationEventBase {
    type: 'REVEAL_CARD';
    payload: {
        cardId: string;
        cardDefinitionId: string;
        controllerId: string;
        revealedFromZone: string; // 'deck' | 'hand' | 'discard' | 'inkwell'
        sourceCardName: string | null;
    };
}

// Stub payloads for declared-but-not-yet-instrumented types
export interface StubAnimationEvent extends AnimationEventBase {
    type: Exclude<AnimationEventType,
        | 'PLAY_CARD' | 'PLAY_ACTION' | 'DRAW_CARD'
        | 'CHALLENGE_DAMAGE' | 'GAIN_LORE' | 'INK_CARD'
        | 'BANISH_CARD' | 'REVEAL_CARD'>;
    payload: Record<string, unknown>;
}

export type AnimationEvent =
    | PlayCardAnimationEvent
    | PlayActionAnimationEvent
    | DrawCardAnimationEvent
    | ChallengeDamageAnimationEvent
    | GainLoreAnimationEvent
    | InkCardAnimationEvent
    | BanishCardAnimationEvent
    | RevealCardAnimationEvent
    | StubAnimationEvent;

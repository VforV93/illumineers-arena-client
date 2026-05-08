import { DeckSource, IDeckCard } from '@/app/_hooks/data/cards';
import { LorcanaGameFormat } from '@/app/_constants/constants';
import { ValueOf } from 'next/dist/shared/lib/constants';

export enum Rarity {
    Common = 'common',
    Uncommon = 'uncommon',
    Rare = 'rare',
    SuperRare = 'super_rare',
    Legendary = 'legendary',
    Enchanted = 'enchanted',
    D100 = 'd100',
    D23 = 'd23',
    Epic = 'epic',
    Iconic = 'iconic',
    Special = 'special',
    SpecialCruise = 'special_cruise',
    SpecialDark = 'special_dark',
    SpecialSands = 'special_sands',
    SpecialStars = 'special_stars',
    SpecialGlitter = 'special_glitter',
    SpecialLocation = 'special_location',
    SpecialChallenge = 'special_challenge',
    SpecialTentacles = 'special_tentacles',
    SpecialBorderBook = 'special_border_book',
    SpecialChallengeBook = 'special_challenge_book',
    SpecialChallengeEnchanted = 'special_challenge_enchanted',
}

export type GameCardData = ICardData | IServerCardData | IOpponentHiddenCardData | IPromptDisplayCardData;

export interface IPreviewCard {
    id: string;
    setId: ICardSetId;
    types: string;
    nameAndSubtitle: string;
    inkColors: IInkColor[];
}

interface ICardServerSetId {
    set: string;
    number: string;
}

export interface IPreviewServerCard {
    id: string;
    set_id: ICardServerSetId;
    types: string;
    name_and_subtitle: string;
    ink_colors: string[];
}

export interface Keyword {
    name: ValueOf<KeywordName>;
    number?: number;
    /** Present when the keyword has an associated activated ability (e.g. Boost). */
    abilityUuid?: string;
}

export enum KeywordName {
    Bodyguard = 'bodyguard',
    Challenger = 'challenger',
    Evasive = 'evasive',
    Reckless = 'reckless',
    Rush = 'rush',
    Singer = 'singer',
    Resist = 'resist',
    Shift = 'shift',
    UniversalShift = 'universal shift',
    PuppyShift = 'puppy shift',
    DiscardShift = 'discard shift',
    Alert = 'alert',
    Ward = 'ward',
    Vanish = 'vanish',
    Boost = 'boost',
    Support = 'support'
}

export interface ICardAbility {
    abilityType: 'triggered' | 'effect' | 'constant' | 'event' | 'alternatePlay' | 'printedText' | 'replacementEffect' | 'damageModification';
    title: string;
    gained: boolean;
    abilityUuid?: string;
}

export enum CardActionType {
    Quest = 'quest',
    Challenge = 'challenge',
    MoveToLocation = 'moveToLocation',
    Play = 'play',
    PlayWithSing = 'playWithSing',
    PlayWithShift = 'playWithShift',
    PlayWithSingTogether = 'playWithSingTogether',
    Ink = 'ink',
    Other = 'other',
    ActivatedAbility = 'activatedAbility',
}

export interface ILegalActionDetails {
    challenge?: { legalTargetUuids: string[] };
    playWithSing?: { legalSingerUuids: string[] };
    playWithShift?: { legalTargetUuids: string[] };
    moveToLocation?: { legalTargetUuids: string[] };
    activatedAbilities?: Array<{ abilityUuid: string; title: string }>;
}
export interface ICardData {
    uuid: string;
    parentCardId?: string;
    count?: number;
    id?: string;
    variant?: { variantCardId: string; rarity: Rarity; effect?: string };
    name?: string;
    subtitle?: string;
    unimplemented?: boolean;
    selected?: boolean;
    selectable: boolean;
    disabled?: boolean;
    handleSelect?: () => void;
    path?: string;
    deckSize?: number;

    willpower?: number;
    strength?: number;
    additionalStrength?: number;
    additionalWillpower?: number;
    moveCost?: number;
    keywords?: Keyword[];
    questValue?: number;
    freshInk?: boolean;
    printedCost?: number;
    cost?: number;
    inkable?: boolean;
    exerted?: boolean;
    damage?: number;
    setId: ICardSetId;
    type: string;
    subcards?: ICardData[];
    // capturedCards?: ICardData[];
    parentLocationId?: string;
    charactersInIds?: string[];
    underCards?: { id: string; facedown: boolean }[];

    shiftedCards?: ICardData[];
    inkColors: IInkColor[];
    printedType?: string;
    sentinel?: boolean;
    types?: string[];
    subtypes?: string[];
    cardAbilities?: ICardAbility[];
    ownerId: string;
    controllerId: string;
    selectionState?: 'viewOnly' | 'selectable' | 'unselectable' | 'selected' | 'invalid';
    zone?: string;
    epicActionSpent?: boolean;
    onStartingSide?: boolean;
    epicDeployActionSpent?: boolean;
    hidden?: boolean;
    isAttacker?: boolean;
    isDefender?: boolean;
    displayText?: string;
    legalActions?: CardActionType[];
    legalActionDetails?: ILegalActionDetails;
}

export interface IServerCardData {
    count: number;
    id: string;
    internal_name: string;
    ink_colors: string[];
    type: string;
    variant_card_id?: string;
}
export type ISetCode = {
    setId: {
        set: string;
        number: string;
    }
    type: string;
    types?: string[];
    id: string;
}

export interface IOpponentHiddenCardData {
    controller: ICardPlayer
    owner: ICardPlayer
    zone: string;

}

interface ICardSetId {
    set: string;
    number: string;
}

export type IInkColor = 'amber' | 'emerald' | 'amethyst' | 'ruby' | 'sapphire' | 'steel';


export interface IPromptDisplayCardData {
    cardUuid: string;
    internalName: string;
    selectionOrder: number;
    selectionState: 'viewOnly' | 'selectable' | 'unselectable' | 'selected' | 'invalid';
    setId: ICardSetId;
}

// Used to handle the how the display of the card should be in the different scenarios
// InPlay - when the card is on the gameboard
// Lobby - When the card is displayed before a game starts
// Prompt - When you need to select a card to choose from an prompt in the game
// Plain - Default display style
export enum CardStyle {
    InPlay = 'inplay',
    Lobby = 'lobby',
    Prompt = 'prompt',
    Plain = 'plain',
    PlainLeader = 'plainLeader'
}

interface ICardPlayer {
    id: string;
    name: string;
    label: string;
    uuid: string;
}

export interface IMatchTableStats {
    leaderId: string,
    baseId: string,
    wins: number,
    losses: number,
    winPercentage: number,
    animationComplete?: boolean,
}

// Interface for opponent stats
export interface IMatchupStatEntity {
    leaderId: string;
    baseId: string;
    wins: number;
    losses: number;
    draws: number;
}

// deckpage stats
export interface IDeckPageStats {
    totalGames: number;
    wins: number;
    losses: number;
    draws: number;
    winPercentage: number;
}

// stats interface
export interface IDeckStats {
    wins: number;
    losses: number;
    draws: number;
    statsByMatchup?: IMatchupStatEntity[];
}

// DeckDetailedData
export interface IDeckDetailedData {
    id: string;
    userId: string;
    isDeleted?: boolean;
    deck: {
        name: string;
        favourite: boolean;
        isBuiltInDeck?: boolean;
        deckJSON: IDeckCard[];
        source?: string;
        ink_colors: string[];
        gameFormats?: LorcanaGameFormat[];
    };
    stats?: IDeckStats;
    // Note: the backend currently returns lightweight objects { id, name } here
    // rather than full ICardData; we keep the type broad and only rely on id/name where used.
    unimplementedCards?: { id: string; name: string }[];
}

// Define interfaces for deck data


export interface StoredDeck {
    name: string;
    favourite: boolean;
    deckID: string;
    isBuiltInDeck: boolean;
    source: DeckSource;
    deckJSON: IDeckCard[];
    ink_colors: string[];
    /** Set code key (e.g. "TFC", "ROF") for built-in decks; from API, used with SetCodeMap for section grouping */
    setCode?: string;
    // Optional list of unimplemented cards in this deck (from backend)
    unimplementedCards?: { id: string; name: string }[];
    gameFormats?: LorcanaGameFormat[];
}

export interface DisplayDeck {
    deckID: string;
    isBuiltInDeck: boolean;
    metadata: { name: string };
    favourite: boolean;
    deckJSON: IDeckCard[];
    source: DeckSource;
    ink_colors: string[];
    /** Set code key (e.g. "TFC", "ROF") for built-in decks; from API, used with SetCodeMap for section grouping */
    setCode?: string;
    // Optional list of unimplemented cards, propagated from StoredDeck
    unimplementedCards?: { id: string; name: string }[];
    // Optional game format(s) for this deck
    gameFormats?: LorcanaGameFormat[];
}

export interface IGameState {
    phase: string;
    playerUpdate: string;
    id: string;
    manualMode: boolean;
    owner: string;
    clientUIProperties: {
        lastPlayedCard: {
            set: string;
            number: string;
        }
    };
    players: {
        [key: string]: {
            id: string;
            name: string;
            label: string;
            uuid: string;
            availableInk: number;
            avatar: string;
            cardback: string;
            banner: string;
            role: string;
            cardPiles: {
                play: ICardData[];
                character: ICardData[];
                item: ICardData[];
                location: ICardData[];
                hand: ICardData[];
                inkwell: ICardData[];
                resources: ICardData[];
                discard: ICardData[];
                outsideTheGame: ICardData[];
                shift: ICardData[];
                under: ICardData[];
            };
        };
    };
    gameOngoing: boolean;
    winners?: string[];
}
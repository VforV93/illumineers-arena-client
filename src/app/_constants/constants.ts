export enum MatchType {
    Custom = 'Custom',
    Private = 'Private',
    Quick = 'Quick',
}

// Alias used by some components; matches backend enum values
export enum MatchmakingType {
    Custom = 'Custom',
    Private = 'Private',
    Quick = 'Quick',
    Ranked = 'Ranked',
    Bot = 'Bot',
}

export enum GamesToWinMode {
    BestOfOne = 'bestOfOne',
    BestOfThree = 'bestOfThree',
}

export enum RematchMode {
    Regular = 'regular',
    Reset = 'reset',
    Bo1ConvertToBo3 = 'bo1ConvertToBo3',
    NewBo3 = 'newBo3'
}

export enum Bo3SetEndedReason {
    Concede = 'concede',
    OnePlayerLobbyTimeout = 'onePlayerLobbyTimeout',
    BothPlayersLobbyTimeout = 'bothPlayersLobbyTimeout',
    WonTwoGames = 'wonTwoGames',
}

export interface IBo3ConcedeResult {
    endedReason: Bo3SetEndedReason.Concede;
    concedingPlayerId: string;
}

export interface IBo3OnePlayerTimeoutResult {
    endedReason: Bo3SetEndedReason.OnePlayerLobbyTimeout;
    timeoutPlayerId: string;
}

export interface IBo3BothPlayersTimeoutResult {
    endedReason: Bo3SetEndedReason.BothPlayersLobbyTimeout;
}

export interface IBo3WonGamesResult {
    endedReason: Bo3SetEndedReason.WonTwoGames;
}

export type IBo3SetEndResult =
    | IBo3ConcedeResult
    | IBo3OnePlayerTimeoutResult
    | IBo3BothPlayersTimeoutResult
    | IBo3WonGamesResult;

    export enum LorcanaGameFormat {
        Core = 'core',
        NextSetPreview = 'nextSetPreview',
        Infinity = 'infinity',
        Invalid = 'invalid',
    }

export const FormatLabels: Record<LorcanaGameFormat, string> = {
    [LorcanaGameFormat.Core]: 'Core',
    [LorcanaGameFormat.NextSetPreview]: 'Next Set Preview',
    [LorcanaGameFormat.Infinity]: 'Infinity',
    [LorcanaGameFormat.Invalid]: 'No format playable',
};

export const ModeLabels: Record<string, string> = {
    [GamesToWinMode.BestOfOne]: 'Best of One',
    [GamesToWinMode.BestOfThree]: 'Best of Three',
};


export const LORCANA_GAME_FORMATS: LorcanaGameFormat[] = [
    LorcanaGameFormat.Core,
    // LorcanaGameFormat.NextSetPreview,  // TODO: Add back when we have a next set preview format
    LorcanaGameFormat.Infinity,
];

/** Central place to control which formats are currently enabled/selectable in the UI */
export const ENABLED_LORCANA_GAME_FORMATS: LorcanaGameFormat[] = [
    LorcanaGameFormat.Core,
    // LorcanaGameFormat.NextSetPreview, // TODO: Add back when we have a next set preview format
    LorcanaGameFormat.Infinity,
];

/**
 * Formats shown in the Ranked matchmaking dropdown (visible, may be disabled).
 * NextSetPreview is never ranked. Infinity is shown but grayed out until it goes live.
 */
export const RANKED_LORCANA_GAME_FORMATS: LorcanaGameFormat[] = [
    LorcanaGameFormat.Core,
    LorcanaGameFormat.Infinity,
];

/**
 * Formats that are currently active/selectable for Ranked matchmaking.
 * Must stay in sync with RANKED_ELIGIBLE_FORMATS on the backend (server/Settings.ts).
 */
export const RANKED_ACTIVE_FORMATS: LorcanaGameFormat[] = [
    LorcanaGameFormat.Core,
    LorcanaGameFormat.Infinity,
];

export enum ZoneName {
    Base = 'base',
    Capture = 'capture',
    Deck = 'deck',
    Discard = 'discard',
    GroundArena = 'groundArena',
    Hand = 'hand',
    OutsideTheGame = 'outsideTheGame',
    Resource = 'resource',
    SpaceArena = 'spaceArena',
}

export interface ISetCodeMap {
    number: string;
    name: string;
    label: string;
}
export const SetCodeMap: Record<string, ISetCodeMap> = {
    TFC: {
        number: '1',
        name: 'The First Chapter',
        label: 'TFC',
    },
    ROF: {
        number: '2',
        name: 'Rise of Floodborn',
        label: 'ROF',
    },
    INK: {
        number: '3',
        name: 'Into The Inklands',
        label: 'INK',
    },
    URS: {
        number: '4',
        name: 'Ursulas Return',
        label: 'URS',
    },
    SSK: {
        number: '5',
        name: 'Shimmering Skies',
        label: 'SSK',
    },
    AZS: {
        number: '6',
        name: 'Azurite Sea',
        label: 'AZS',
    },
    ARI: {
        number: '7',
        name: 'Archazia\'s Island',
        label: 'ARI',
    },
    JAF: {
        number: '8',
        name: 'Reign of Jafar',
        label: 'JAF',
    },
    FAB: {
        number: '9',
        name: 'Fabled',
        label: 'FAB',
    },
    WHI: {
        number: '10',
        name: 'Whispers in the Well',
        label: 'WHI',
    },
    WSP: {
        number: '11',
        name: 'Winterspell',
        label: 'WSP',
    },
    WIL: {
        number: '12',
        name: 'Wilds Unknown',
        label: 'WIL',
    },
}

export const cardbacks = [
    { id: '1', source: 'Default' },
    { id: '2', source: 'Reverse' },
    { id: '3', source: 'Reign of the Jaffar' },
    { id: '4', source: 'Azurite Sea' },
    { id: '5', source: 'Ursula returns' },
    { id: '6', source: 'Whispers in the Well' },
    { id: '7', source: 'Winterspell' },
    { id: '8', source: 'Wilds Unknown' },
];

export const banners = [
    { id: '1', source: 'Amber' },
    { id: '2', source: 'Amethyst' },
    { id: '3', source: 'Emerald' },
    { id: '4', source: 'Ruby' },
    { id: '5', source: 'Sapphire' },
    { id: '6', source: 'Steel' },
];

/** localStorage key for user preference: which game board layout to use */
export const GAME_BOARD_LAYOUT_KEY = 'illumineers-game-board-layout';

/** localStorage key for "Keep exploring" (queue in background; stay on home / browse). Shared by Quick and Ranked. */
export const BACKGROUND_QUEUE_MODE_STORAGE_KEY = 'backgroundQueueMode';

export type GameBoardLayoutPreference = 'new' | 'old';

/** Drag type for react-dnd: game card dragged onto zones */
export const GAME_CARD_DRAG_TYPE = 'GAME_CARD';

/** In-play character tilt when exerted; must match drop highlight rotation (characterDropTargetHighlightSx). */
export const IN_PLAY_EXERTED_CHARACTER_ROTATE_DEG = 4;
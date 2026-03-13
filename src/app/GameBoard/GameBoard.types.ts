import { ICardData } from '../_components/_sharedcomponents/Cards/CardTypes';
import type { ICardDataWithFade, LocationGroup } from '../_components/Gameboard/_subcomponents/useHandleCards';
import type { IGameEndState } from '../_components/_sharedcomponents/Preferences/Preferences.types';

export interface GameBoardLayoutProps {
    connectedPlayer: string;
    opponentPlayer: string;
    displayPlayerCharacters: ICardDataWithFade[];
    displayPlayerItems: ICardDataWithFade[];
    displayPlayerLocations: ICardDataWithFade[];
    displayOpponentCharacters: ICardDataWithFade[];
    displayOpponentItems: ICardDataWithFade[];
    displayOpponentLocations: ICardDataWithFade[];
    playerLocationsGrouped: LocationGroup[];
    opponentLocationsGrouped: LocationGroup[];
    newShiftedParentIds: Set<string>;
    playerLore: number;
    opponentLore: number;
    playerCardback: string;
    opponentCardback: string;
    playerHand: ICardData[];
    opponentHand: ICardData[];
    playerInkwell: ICardData[];
    opponentInkwell: ICardData[];
    playerAvailableInk: number;
    opponentAvailableInk: number;
    playerSelectableInk: boolean;
    opponentSelectableInk: boolean;
    winners: string[] | undefined;
    preferenceTabs: string[];
    sidebarOpen: boolean;
    compactSidebarExpanded: boolean;
    onCompactSidebarToggle: () => void;
    isPreferenceOpen: boolean;
    onPreferenceToggle: () => void;
    getWinnerDisplayName: (winnerName: string) => string;
    /** When set, PreferencesComponent shows game-end title/subtitle (Bo3, win/loss, etc.). */
    gameEndState?: IGameEndState;
}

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
    activeBackground: string;
    playerHand: ICardData[];
    opponentHand: ICardData[];
    playerInkwell: ICardData[];
    opponentInkwell: ICardData[];
    playerAvailableInk: number;
    opponentAvailableInk: number;
    playerSelectableInk: boolean;
    opponentSelectableInk: boolean;
    preferenceTabs: string[];
    /** Box-shadow CSS value for the player's turn aura (bottom of board). */
    playerAuraBoxShadow: string;
    /** Box-shadow CSS value for the opponent's turn aura (top of board). */
    opponentAuraBoxShadow: string;
    sidebarOpen: boolean;
    compactSidebarExpanded: boolean;
    onCompactSidebarToggle: () => void;
    isPreferenceOpen: boolean;
    onPreferenceToggle: () => void;
    /** When set, PreferencesComponent shows game-end title/subtitle (Bo3, win/loss, etc.). */
    gameEndState?: IGameEndState;
    promptTitle: string;
    menuTitle: string;
    hideMenuTitle: boolean;
    playerDeckCount: number;
    opponentDeckCount: number;
}

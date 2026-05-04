import { IServerCardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { GamesToWinMode, IBo3SetEndResult } from '@/app/_constants/constants';
import type { Role } from '@/app/_utils/roleUtils';
import type { RankTier } from '@/app/_constants/rankingTypes';

export interface IPlayersProps {
    isLobbyView?: boolean;
}
export interface ISetUpProps {
    readyStatus: boolean;
    owner: boolean;
    onViewDeck?: () => void;
}

export interface ILobbyDeckData {
    leader: IServerCardData[];
    base: IServerCardData[];
    deckCards: IServerCardData[];
    sideboard: IServerCardData[];
}

export interface IRankedLobbyUserSnapshot {
    tier: RankTier;
    subTier: number | null;
    masterRank?: number | null;
}

export interface ILobbyUserProps {
    id: string;
    username: string;
    ready: boolean;
    deck: ILobbyDeckData;
    avatar: string;
    state?: 'connected' | 'disconnected';
    reportedBugs?: number;
    role: Role;
    rankedLobbySnapshot?: IRankedLobbyUserSnapshot;
}

export interface IWinHistory {
    gamesToWinMode: GamesToWinMode;
    currentGameNumber?: number;
    winsPerPlayer?: Record<string, number>;
    setEndResult?: IBo3SetEndResult | null;
    playerNames?: Record<string, string>;
}
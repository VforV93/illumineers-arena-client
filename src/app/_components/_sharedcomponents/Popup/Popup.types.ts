import { ICardData } from '../Cards/CardTypes';

export enum PopupSource {
    PromptState = 'promptstate',
    User = 'user'
}

export type PopupButton = {
    text: string;
    uuid: string;
    command: string;
    arg: string;
    gameObject?: string;
    selected?: boolean;
    disabled?: boolean;
};

export type PerCardButton = {
    arg: string;
    command: string;
    text: string;
};

export type DefaultPopup = {
    type: 'default';
    uuid: string;
    title: string;
    description?: string;
    buttons: PopupButton[];
    source: PopupSource;
};

export type BagPopup = {
    type: 'bag';
    uuid: string;
    title: string;
    description?: string;
    buttons: PopupButton[];
    source: PopupSource;
};

export type ListOptionPopup = {
    type: 'list';
    uuid: string;
    title: string;
    description?: string;
    buttons: PopupButton[];
    source: PopupSource;
};
export type SelectCardsPopup = {
    type: 'select';
    uuid: string;
    title: string;
    description?:string;
    cards: ICardData[];
    perCardButtons: PerCardButton[];
    buttons: PopupButton[];
    source: PopupSource;
};

export type PilePopup = {
    type: 'pile';
    uuid: string;
    title: string;
    subtitle?: string;
    cardback: string;
    cards: ICardData[];
    source: PopupSource;
    buttons: PopupButton[] | null;
    isPlayableInside?: boolean;
};

export type DropdownPopup = {
    type: 'dropdown';
    uuid: string;
    title: string;
    description?: string;
    options: string[];
    source: PopupSource;
};

export type ChooseModalPopup = {
    type: 'chooseModal';
    uuid: string;
    title: string;
    description?: string;
    gameObject?: string;
    /** Optional card UUID to display in the left card slot (resolved from player card piles) */
    buttons: PopupButton[];
    source: PopupSource;
};

export type LeaveGamePopup = {
    type: 'leaveGame';
    uuid: string;
    source: PopupSource;
};

export type OrderCardsPopup = {
    type: 'orderCards';
    uuid: string;
    title: string;
    description?: string;
    cards: ICardData[];
    source: PopupSource;
}

export type DiceRollPopup = {
    type: 'diceRoll';
    uuid: string;
    title: string;
    myRoll: number | null;
    opponentRoll: number | null;
    isTie: boolean;
    hasRolled: boolean;
    rollButton: PopupButton | null;
    source: PopupSource;
};
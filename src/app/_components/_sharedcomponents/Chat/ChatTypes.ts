import type { ReactNode } from 'react';

export enum ChatObjectType {
    Player = 'player',
    Card = 'card',
}

export interface IChatObject {
    id: string;
    name: string;
    label: string;
    uuid: string;
    type: ChatObjectType;
    setId?: {
        set: string;
        number: number;
    };
    controllerId?: string;
    printedType?: string;
}


export interface IAlertMessage {
    alert: {
        type: 'notification' | 'warning' | 'danger' | 'readyStatus';
        message: (IChatObject | string | number)[];
    };
}

export interface IPlayerChatMessage {
    type: 'playerChat';
    id: string;
    name: string;
}

// Player chat message array: first element is player info, rest is message content
export type IPlayerChatMessageArray = [IPlayerChatMessage, ...(string | number)[]];

export type IChatMessageContent = IAlertMessage | IPlayerChatMessageArray | (IChatObject | string | number)[];
export interface IChatEntry {
    date: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    message: any;
}
export interface IGameChat {
    messages: IChatEntry[];
}
export interface IChatProps {
    chatHistory: IChatEntry[];
    chatMessage: string;
    playerRoll?: number;
    opponentRoll?: number;
    setChatMessage: (message: string) => void;
    handleChatSubmit: () => void;
    setIsFocused?: (focused: boolean) => void;
    /** When true (default), Chat renders the heading row (e.g. "Chat") and places free-chat request UI beside it when applicable. When false, the parent owns the heading and full-width controls stay below the input row. */
    showChatHeading?: boolean;
    /** Label for the built-in heading; default "Chat". */
    chatHeadingText?: string;
    /** Rendered before the heading label (e.g. drawer collapse control). */
    chatHeadingPrefix?: ReactNode;
}

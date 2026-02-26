'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { IChatProps, IChatEntry, IChatObject, ChatObjectType, IPlayerChatMessageArray, IChatMessageContent } from './ChatTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { ICardData } from '../Cards/CardTypes';
import { AppSelect } from '@/app/_components/ui/AppSelect/AppSelect';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { cn } from '@/lib/utils';

const PREDEFINED_MESSAGES = [
    'Good luck!',
    'Well played!',
    'Good game!',
    'Nice move!',
    'Thanks!',
    'Oops!',
    'Thinking...',
    'Sorry!',
    'That was close!',
    'Amazing!',
];

const SELECT_OPTIONS = PREDEFINED_MESSAGES.map((message) => ({
    value: message,
    label: message,
}));

const getSpectatorDisplayName = (
    playerId: string,
    connectedPlayer: string,
    getOpponent: (player: string) => string
): string => {
    if (playerId === connectedPlayer) return 'Player 1';
    if (playerId === getOpponent(connectedPlayer)) return 'Player 2';
    return 'Unknown Player';
};

/** Colori allineati alla vecchia implementazione MUI (blu/rosso come in theme --initiative-*) */
const CHAT_COLORS = {
    divider: '#fff',
    chatEntryBorder: '#FFFE5031',
    messageText: '#fff',
    notification: '#08f6ff',
    warning: 'yellow',
    danger: 'red',
    readyStatus: 'green',
    player1: '#008aff',
    player2: '#ff2945',
    chatAreaBg: '#1e1e1e',
    inputBg: '#282828',
    selectText: '#fff',
    selectPlaceholder: '#999',
    sendIcon: '#fff',
    sendIconDisabled: '#666',
} as const;

const getPlayerColor = (playerId: string, connectedPlayer: string): string => {
    return playerId === connectedPlayer ? CHAT_COLORS.player1 : CHAT_COLORS.player2;
};

const alertColors: Record<string, string> = {
    notification: CHAT_COLORS.notification,
    warning: CHAT_COLORS.warning,
    danger: CHAT_COLORS.danger,
    readyStatus: CHAT_COLORS.readyStatus,
};

const Chat: React.FC<IChatProps> = ({
    chatHistory,
    chatMessage,
    setChatMessage,
    handleChatSubmit,
    setIsFocused,
}) => {
    const { connectedPlayer, isSpectator, getOpponent } = useGame();
    const chatEndRef = useRef<HTMLDivElement | null>(null);
    const [previewCardType, setPreviewCardType] = useState<string>('');

    const {
        anchorElement,
        open,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
        previewImage,
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: { vertical: 'center', horizontal: 'left' },
        defaultTransformOrigin: { vertical: 'center', horizontal: 'right' },
    });

    const formatMessageItem = (item: IChatObject | string | number, itemIndex: number) => {
        if (item == null) return '[null]';
        if (typeof item === 'object') {
            if (item.type === ChatObjectType.Card) {
                const displayName = item.name;
                const card = item as any as ICardData;
                return (
                    <span
                        key={`card-${itemIndex}`}
                        className="underline decoration-dotted cursor-pointer"
                        style={{
                            color: getPlayerColor(card.controllerId!, connectedPlayer),
                        }}
                        onMouseEnter={(event) => handlePreviewOpen(event, `url(${s3URLByCard(card)})`)}
                        onMouseLeave={handlePreviewClose}
                    >
                        {displayName}
                    </span>
                );
            }
            if (item.type === ChatObjectType.Player) {
                const displayName = isSpectator && item.id
                    ? getSpectatorDisplayName(item.id, connectedPlayer, getOpponent)
                    : item.name;
                return (
                    <span
                        key={`player-${itemIndex}`}
                        style={{ color: getPlayerColor(item.id, connectedPlayer) }}
                    >
                        {displayName}
                    </span>
                );
            }
            const displayName = isSpectator && item.id
                ? getSpectatorDisplayName(item.id, connectedPlayer, getOpponent)
                : item.name;
            return (
                <span key={`unknown-${itemIndex}`} style={{ color: CHAT_COLORS.messageText }}>
                    {displayName}
                </span>
            );
        }
        if (typeof item === 'string' || typeof item === 'number') return item;
        return '[invalid]';
    };

    const formatSystemMessage = (
        messageContent: (IChatObject | string | number)[],
        index: number,
        isAlert: boolean = false,
        alertType?: string
    ) => {
        const messageComponents = messageContent.map((item, itemIndex) =>
            formatMessageItem(item, itemIndex)
        );
        const alertStyle = isAlert && alertType && alertColors[alertType];
        return (
            <div
                key={index}
                className="py-2 px-1 text-xs md:text-sm leading-tight md:leading-normal"
                style={{
                    borderTop: `1px solid ${CHAT_COLORS.chatEntryBorder}`,
                    color: alertStyle ? alertStyle : CHAT_COLORS.messageText,
                }}
            >
                {messageComponents}
            </div>
        );
    };

    const formatPlayerChatMessage = (message: IPlayerChatMessageArray, index: number) => {
        const [playerMessage, ...messageContent] = message;
        const displayName = isSpectator
            ? getSpectatorDisplayName(playerMessage.id, connectedPlayer, getOpponent)
            : playerMessage.name;
        const playerColor = getPlayerColor(playerMessage.id, connectedPlayer);

        return (
            <div
                key={index}
                className="py-2 px-1 text-xs md:text-sm leading-tight md:leading-normal"
                style={{
                    borderTop: `1px solid ${CHAT_COLORS.chatEntryBorder}`,
                    backgroundColor: `color-mix(in srgb, ${playerColor} 22%, transparent)`,
                    color: CHAT_COLORS.messageText,
                }}
            >
                <span style={{ color: playerColor, fontWeight: 'bold' }}>{displayName}</span>
                {' : '}
                {messageContent.join('')}
            </div>
        );
    };

    const formatMessage = (message: IChatMessageContent, index: number) => {
        if ('alert' in message) {
            return formatSystemMessage(message.alert.message, index, true, message.alert.type);
        }
        if (Array.isArray(message)) {
            if (
                message.length > 0 &&
                typeof message[0] === 'object' &&
                'type' in message[0] &&
                message[0].type === 'playerChat'
            ) {
                return formatPlayerChatMessage(message as IPlayerChatMessageArray, index);
            }
            return formatSystemMessage(message as (IChatObject | string | number)[], index);
        }
        return null;
    };

    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatHistory]);

    return (
        <>
            <div
                className="mt-1 mb-1 w-full"
                style={{ backgroundColor: CHAT_COLORS.divider, height: 1 }}
                aria-hidden
            />
            <div
                className="p-2 min-h-[100px] overflow-y-auto flex-1"
                style={{ backgroundColor: CHAT_COLORS.chatAreaBg }}
            >
                {chatHistory?.map((chatEntry: IChatEntry, index: number) =>
                    formatMessage(chatEntry.message, index)
                )}
                <div ref={chatEndRef} />
            </div>

            <div
                className="flex items-center w-full px-1 md:px-2 mb-2 min-h-6 md:min-h-10"
                style={{ backgroundColor: CHAT_COLORS.chatAreaBg }}
                onFocus={() => setIsFocused?.(true)}
                onBlur={() => setIsFocused?.(false)}
            >
                {!isSpectator && (
                    <>
                        <AppSelect
                            value={chatMessage || ''}
                            onValueChange={setChatMessage}
                            placeholder="Select a message..."
                            options={SELECT_OPTIONS}
                            className="flex-1 min-w-0 max-w-full text-xs md:text-sm h-7 md:h-9 [&_span]:text-[#fff] data-[placeholder]:text-[#999]"
                        />
                        <AppButton
                            type="button"
                            variant="secondary"
                            size="icon"
                            className="ml-1 h-7 w-7 md:h-9 md:w-9 flex-shrink-0"
                            style={{ color: CHAT_COLORS.sendIcon }}
                            onClick={handleChatSubmit}
                            disabled={!chatMessage}
                            aria-label="Send message"
                        >
                            <Send
                                className="h-4 w-4"
                                style={{ color: chatMessage ? CHAT_COLORS.sendIcon : CHAT_COLORS.sendIconDisabled }}
                            />
                        </AppButton>
                    </>
                )}
            </div>
            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                cardType={previewCardType}
                previewImage={previewImage}
                anchorOrigin={popoverConfig().anchorOrigin}
                transformOrigin={popoverConfig().transformOrigin}
            />
        </>
    );
};

export default Chat;

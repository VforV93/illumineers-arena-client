'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { IChatProps, IChatEntry, IChatObject, ChatObjectType, IPlayerChatMessageArray, IChatMessageContent } from './ChatTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { ICardData } from '../Cards/CardTypes';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput/AppInput';
import FormattedText from '../FormattedText';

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
    readyStatus: '#05df72',
    player1: '#008aff',
    player2: '#ff2945',
    inputBg: '#282828',
    selectText: '#fff',
    selectPlaceholder: '#999',
    sendIcon: '#fff',
    sendIconDisabled: 'lightgray',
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
    showChatHeading = true,
    chatHeadingText = 'Chat',
    chatHeadingPrefix,
}) => {
    const { connectedPlayer, isSpectator, getOpponent, freeChatEnabled, freeChatRequestPending, setFreeChatRequestPending, freeChatRequestSent, setFreeChatRequestSent, sendLobbyMessage, lobbyState } = useGame();
    const chatEndRef = useRef<HTMLDivElement | null>(null);
    const inputWrapperRef = useRef<HTMLDivElement | null>(null);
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
        if (typeof item === 'string' || typeof item === 'number') return <FormattedText key={`text-${itemIndex}`} text={item.toString()} />;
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
                className="py-2 px-1 text-md md:text-sm leading-tight md:leading-normal"
                style={{
                    borderTop: `1px solid ${CHAT_COLORS.chatEntryBorder}`,
                    color: alertStyle ? alertStyle : CHAT_COLORS.messageText,
                    overflowWrap: 'break-word',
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
                className="py-2 px-1 text-md md:text-sm leading-tight md:leading-normal"
                style={{
                    borderTop: `1px solid ${CHAT_COLORS.chatEntryBorder}`,
                    backgroundColor: `color-mix(in srgb, ${playerColor} 22%, transparent)`,
                    color: CHAT_COLORS.messageText,
                    overflowWrap: 'break-word',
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

    useEffect(() => {
        const handleMouseDown = (e: MouseEvent) => {
            const target = e.target as Node;
            const container = inputWrapperRef.current;
            if (!container) return;

            if (container.contains(target)) return;

            const el = target as HTMLElement;
            if (el.closest?.('[data-radix-select-viewport]') || el.closest?.('[data-radix-select-content]')) return;
            if (el.closest?.('[data-radix-popper-content-wrapper]')) return;

            const active = document.activeElement;
            if (active && container.contains(active)) {
                (active as HTMLElement).blur();
            }
            setIsFocused?.(false);
        };
        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, [setIsFocused]);

    /** Free-chat promotion (compact for header row, full-width fallback when heading is external). */
    const renderFreeChatRequestControls = (layout: 'inline' | 'stacked') => {
        if (isSpectator || lobbyState?.isBotGame || freeChatEnabled || freeChatRequestPending) {
            return null;
        }
        if (layout === 'inline') {
            if (freeChatRequestSent) {
                return (
                    <span
                        className="text-xs text-right truncate max-w-[min(180px,50%)] shrink"
                        style={{ color: CHAT_COLORS.sendIconDisabled }}
                        title="Waiting for opponent to accept or decline..."
                    >
                        Waiting for opponent...
                    </span>
                );
            }
            return (
                <AppButton
                    type="button"
                    variant="ghost"
                    className="h-8 shrink-0 text-xs gap-1 px-2.5 whitespace-nowrap"
                    title="Request free chat"
                    aria-label="Request free chat"
                    onClick={() => {
                        sendLobbyMessage(['requestFreeChat']);
                        setFreeChatRequestSent(true);
                    }}
                >
                    <MessageSquare className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="hidden sm:inline">Request free chat</span>
                    <span className="sm:hidden">Free chat</span>
                </AppButton>
            );
        }
        if (freeChatRequestSent) {
            return (
                <div
                    className="w-full text-center text-md md:text-xs py-1"
                    style={{ color: CHAT_COLORS.sendIconDisabled }}
                >
                    Waiting for opponent to accept or decline...
                </div>
            );
        }
        return (
            <AppButton
                type="button"
                variant="ghost"
                className="w-full h-8 text-xs gap-1.5"
                title="Request free chat"
                aria-label="Request free chat"
                onClick={() => {
                    sendLobbyMessage(['requestFreeChat']);
                    setFreeChatRequestSent(true);
                }}
            >
                <MessageSquare className="h-3.5 w-3.5" />
                Request free chat
            </AppButton>
        );
    };

    return (
        <>
            {showChatHeading && (
                <div className="flex items-center justify-between gap-2 flex-wrap px-2 pt-2 pb-1 md:px-4 md:pt-4 md:pb-2 shrink-0">
                    <div className="flex min-w-0 items-center gap-2">
                        {chatHeadingPrefix ? <span className="flex shrink-0 items-center">{chatHeadingPrefix}</span> : null}
                        <span
                            className="text-xs font-semibold uppercase tracking-wider truncate"
                            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                            {chatHeadingText}
                        </span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2 justify-end">{renderFreeChatRequestControls('inline')}</div>
                </div>
            )}
            <div
                className="mt-1 mb-1 w-full"
                style={{ backgroundColor: CHAT_COLORS.divider, height: 1 }}
                aria-hidden
            />
            <div
                // Important: allow the scroll container to shrink inside a flex column.
                // Without `min-h-0`, the flex item may grow to fit content and push the layout down.
                className="p-2 min-h-0 max-h-full overflow-y-auto flex-1"
            >
                {chatHistory?.map((chatEntry: IChatEntry, index: number) =>
                    formatMessage(chatEntry.message, index)
                )}
                <div ref={chatEndRef} />
            </div>

            {!isSpectator && !lobbyState?.isBotGame && (
                <>
                    {/* Pending request banner — shown to the receiving player */}
                    {freeChatRequestPending && (
                        <div className="flex items-center gap-2 w-full px-1 md:px-2 mb-1 text-md md:text-xs" style={{ color: 'yellow' }}>
                            <span className="flex-1">Opponent wants to enable free chat</span>
                            <AppButton
                                size="sm"
                                variant="primary"
                                onClick={() => {
                                    sendLobbyMessage(['respondFreeChat', true]);
                                    setFreeChatRequestPending(false);
                                }}
                            >
                                Accept
                            </AppButton>
                            <AppButton
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                    sendLobbyMessage(['respondFreeChat', false]);
                                    setFreeChatRequestPending(false);
                                }}
                            >
                                Decline
                            </AppButton>
                        </div>
                    )}

                    <div
                        ref={inputWrapperRef}
                        className="flex flex-col w-full px-1 md:px-2 mb-2 gap-1"
                        onFocus={() => setIsFocused?.(true)}
                        onBlur={() => setIsFocused?.(false)}
                    >
                        {freeChatEnabled ? (
                            /* Free-text mode */
                            <div className="flex items-center w-full min-h-6 md:min-h-10">
                                <AppInput
                                    fullWidth={false}
                                    className="flex-1 min-w-0 max-w-full text-md md:text-sm h-9 [&_span]:text-[#fff] data-[placeholder]:text-[#999]"
                                    placeholder="Type a message..."
                                    value={chatMessage || ''}
                                    maxLength={500}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && chatMessage) handleChatSubmit();
                                    }}
                                />
                                <AppButton
                                    type="button"
                                    variant="secondary"
                                    size="icon"
                                    className="ml-1 h-9 w-9 flex-shrink-0"
                                    onClick={handleChatSubmit}
                                    disabled={!chatMessage}
                                    aria-label="Send message"
                                >
                                    <Send
                                        className="h-4 w-4"
                                        style={{ color: chatMessage ? CHAT_COLORS.sendIcon : CHAT_COLORS.sendIconDisabled }}
                                    />
                                </AppButton>
                            </div>
                        ) : (
                            /* Predefined-message mode */
                            <>
                                <div className="flex items-center w-full min-h-6 md:min-h-10">
                                    <AppSelect
                                        value={chatMessage || ''}
                                        onValueChange={setChatMessage}
                                        placeholder="Select a message..."
                                        options={SELECT_OPTIONS}
                                        className="flex-1 min-w-0 max-w-full text-md md:text-sm h-9 [&_span]:text-[#fff] data-[placeholder]:text-[#999]"
                                    />
                                    <AppButton
                                        type="button"
                                        variant="secondary"
                                        size="icon"
                                        className="ml-1 h-9 w-9 flex-shrink-0"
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
                                </div>

                                {/* Request free-chat — beside title when Chat owns the heading, else full-width row */}
                                {!showChatHeading &&
                                    renderFreeChatRequestControls('stacked')}
                            </>
                        )}
                    </div>
                </>
            )}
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

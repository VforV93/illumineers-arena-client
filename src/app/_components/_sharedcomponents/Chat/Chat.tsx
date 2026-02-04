import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
    Box,
    Select,
    MenuItem,
    IconButton,
    Divider,
    Typography,
} from '@mui/material';
import { Send } from '@mui/icons-material';
import { IChatProps, IChatEntry, IChatObject, ChatObjectType, IPlayerChatMessageArray, IChatMessageContent } from './ChatTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { ICardData } from '../Cards/CardTypes';

// Predefined chat messages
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

const getSpectatorDisplayName = (
    playerId: string,
    connectedPlayer: string,
    getOpponent: (player: string) => string
): string => {
    if (playerId === connectedPlayer) return 'Player 1';
    if (playerId === getOpponent(connectedPlayer)) return 'Player 2';
    return 'Unknown Player';
};

const getPlayerColor = (playerId: string, connectedPlayer: string): string => {
    return playerId === connectedPlayer ? 'var(--initiative-blue)' : 'var(--initiative-red)';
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
        if (item == null) {
            return '[null]';
        }
        if (typeof item === 'object') {
            if (item.type === ChatObjectType.Card) {
                const displayName = item.name;

                const card = item as any as ICardData;

                return (
                    <span
                        key={`card-${itemIndex}`}
                        style={{
                            color: getPlayerColor(card.controllerId!, connectedPlayer),
                            textDecoration: 'underline',
                            textDecorationStyle: 'dotted',
                            cursor: 'pointer',
                        }}
                        onMouseEnter={(event) => handlePreviewOpen(event, `url(${s3URLByCard(card)})`)}
                        onMouseLeave={handlePreviewClose}
                    >
                        {displayName}
                    </span>
                );
            }

            if (item.type === ChatObjectType.Player) {
                // Only players should use spectator display names
                const displayName = isSpectator && item.id
                    ? getSpectatorDisplayName(item.id, connectedPlayer, getOpponent)
                    : item.name;

                return (
                    <span key={`player-${itemIndex}`} style={{
                        color: getPlayerColor(item.id, connectedPlayer)
                    }}>
                        {displayName}
                    </span>
                );
            }

            // Fallback for unknown object types
            const displayName = isSpectator && item.id
                ? getSpectatorDisplayName(item.id, connectedPlayer, getOpponent)
                : item.name;
            return (
                <span key={`unknown-${itemIndex}`} style={{ color: '#fff' }}>
                    {displayName}
                </span>
            );
        }
        if (typeof item === 'string' || typeof item === 'number') {
            return item;
        }
        return '[invalid]';
    };

    const formatSystemMessage = (
        messageContent: (IChatObject | string | number)[], 
        index: number, 
        isAlert: boolean = false, 
        alertType?: string
    ) => {
        const getAlertStyle = (type: string) => {
            const alertColors = {
                notification: '#08f6ff',
                warning: 'yellow',
                danger: 'red',
                readyStatus: 'green'
            };

            const color = alertColors[type as keyof typeof alertColors];
            return color ? { color } : styles.messageText;
        };

        const messageComponents = messageContent.map((item, itemIndex) => 
            formatMessageItem(item, itemIndex)
        );
        
        const textStyle = isAlert && alertType ? getAlertStyle(alertType) : styles.messageText;
        
        return (
            <Box key={index} sx={styles.chatEntryBox}>
                <Typography sx={textStyle as any} component="div">
                    {messageComponents}
                </Typography>
            </Box>
        );
    };

    const formatPlayerChatMessage = (message: IPlayerChatMessageArray, index: number) => {
        const [playerMessage, ...messageContent] = message;
        const displayName = isSpectator 
            ? getSpectatorDisplayName(playerMessage.id, connectedPlayer, getOpponent)
            : playerMessage.name;
        const playerColor = getPlayerColor(playerMessage.id, connectedPlayer);

        return (
            <Box key={index} sx={{ ...styles.chatEntryBox, backgroundColor: `color-mix(in srgb, ${playerColor} 13%, transparent)` }}>
                <Typography sx={styles.messageText}>
                    <span style={{ 
                        color: playerColor,
                        fontWeight: 'bold'
                    }}>
                        {displayName}
                    </span>
                    : {messageContent.join('')}
                </Typography>
            </Box>
        );
    };


    const formatMessage = (message: IChatMessageContent, index: number) => {
        if ('alert' in message) {
            return formatSystemMessage(message.alert.message, index, true, message.alert.type);
        }
        
        if (Array.isArray(message)) {
            if (message.length > 0 && 
                typeof message[0] === 'object' && 'type' in message[0] && message[0].type === 'playerChat') {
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
    // ------------------------STYLES------------------------//

    const styles = {
        divider: {
            backgroundColor: '#fff',
            mt: '.5vh',
            mb: '0.5vh',
        },
        chatBox: {
            p: '0.5em',
            minHeight: '100px',
            overflowY: 'auto',
            backgroundColor: '#28282800',
            flex: 1,
        },
        chatEntryBox: {
            p: '1rem .25rem',
            borderTop: '1px solid',
            borderColor: '#FFFE5031',
        },
        messageText: {
            fontSize: { xs: '0.75em', md: '1em' },
            color: '#fff',
            lineHeight: { xs: '0.75rem', md: '1rem' },
        },
        playerName: {
            fontSize: { xs: '0.75em', md: '1em' },
            lineHeight: { xs: '0.75rem', md: '1rem' },
        },
        notificationText: {
            fontSize: { xs: '0.85em', md: '1em' },
            color: 'rgb(134, 97, 228)',
            fontWeight: 'bold',
            lineHeight: { xs: '0.85rem', md: '1em' },
        },
        warningText: {
            fontSize: { xs: '0.85em', md: '1em' },
            color: 'yellow',
            lineHeight: { xs: '0.85rem', md: '1em' },
        },
        alertText: {
            fontSize: { xs: '0.85em', md: '1em' },
            color: 'red',
            lineHeight: { xs: '0.85rem', md: '1em' },
        },
        readyStatusText: {
            fontSize: { xs: '0.85em', md: '1em' },
            color: 'green',
            fontWeight: 'bold',
            lineHeight: { xs: '0.85rem', md: '1em' },
        },
        inputContainer: {
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            backgroundColor: '#28282800',
            px: { xs: '0.2em', md: '0.5em' },
            mb: 2,
            minHeight: { xs: '1.5rem', md: '2.6rem' },
        },
        selectField: {
            backgroundColor: '#28282800',
            color: '#fff',
            borderRadius: '4px',
            flexGrow: 1,
            flex: 1,
            maxWidth: '100%',
            minWidth: 0,
            mb: 0,
            width: '100%',
            fontSize: { xs: '0.75em', md: '1em' },
            height: { xs: '1.8rem', md: '2.2rem' },
            // '& .MuiOutlinedInput-root': {
            //     color: '#fff',
            //     padding: '0.3em 0.5em',
            //     '& fieldset': {
            //         borderColor: '#fff',
            //     },
            // },
            '& .MuiOutlinedInput-root.Mui-focused': {
                '& fieldset': {
                    borderColor: '#fff',
                },
            },
            '& .MuiSelect-select': {
                color: '#fff',
                padding: '0.3em 0.5em',
            },
            '& .MuiSelect-icon': {
                color: '#fff',
            },
        }
    }



    return (
        <>
            <Divider sx={styles.divider} />
            <Box sx={styles.chatBox}>
                {chatHistory && chatHistory.map((chatEntry: IChatEntry, index: number) => {
                    return formatMessage(chatEntry.message, index);
                })}
                <Box ref={chatEndRef} />
            </Box>


            <Box sx={styles.inputContainer}>
                {!isSpectator && (
                    <>
                        <Select
                            variant="outlined"
                            displayEmpty
                            value={chatMessage}
                            onBlur={() => { if (setIsFocused) setIsFocused(false); }}
                            onFocus={() => { if (setIsFocused) setIsFocused(true); }}
                            onChange={(e) => setChatMessage(e.target.value as string)}
                            sx={styles.selectField}
                            // IconComponent={undefined}
                            renderValue={(selected) => {
                                if (!selected) {
                                    return <span style={{ color: '#999' }}>Select a message...</span>;
                                }
                                return selected;
                            }}
                        >

                            {PREDEFINED_MESSAGES.map((message) => (
                                <MenuItem key={message} value={message}>
                                    {message}
                                </MenuItem>
                            ))}
                        </Select>
                        <IconButton
                            sx={{ ml: 1 }}
                            size="small"
                            onClick={handleChatSubmit}
                            disabled={!chatMessage}
                        >
                            <Send sx={{ color: chatMessage ? '#fff' : '#666', fontSize: '1.1em' }} />
                        </IconButton>
                    </>
                )}
            </Box>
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
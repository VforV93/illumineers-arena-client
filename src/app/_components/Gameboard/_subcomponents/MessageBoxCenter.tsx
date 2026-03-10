import React, { useState, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import CardActionTrayNew from './PlayerTray/CardActionTrayNew';
import { debugBorder } from '@/app/_utils/debug';
import { useGame } from '@/app/_contexts/Game.context';
import FormattedText from '../../_sharedcomponents/FormattedText';


interface IMessageBoxCenterProps {
    isChatFocused: boolean;
}

const MessageBoxCenter: React.FC<IMessageBoxCenterProps> = ({ isChatFocused }) => {
    const { gameState, connectedPlayer } = useGame();
    const promptTitle = gameState?.players[connectedPlayer].promptState.promptTitle;
    const menuTitle = gameState?.players[connectedPlayer].promptState.menuTitle;
    const [isExpanded, setIsExpanded] = useState(false);
    const [hasOverflow, setHasOverflow] = useState(false);
    const textRef = useRef<HTMLSpanElement | null>(null);

    useEffect(() => {
        const checkOverflow = () => {
            if (!textRef.current) return;
            const element = textRef.current;

            // When expanded, we always show the button so user can collapse.
            if (isExpanded) {
                setHasOverflow(true);
                return;
            }

            const isOverflowing =
                element.scrollHeight > element.clientHeight ||
                element.scrollWidth > element.clientWidth;
            setHasOverflow(isOverflowing);
        };

        checkOverflow();
        window.addEventListener('resize', checkOverflow);
        return () => window.removeEventListener('resize', checkOverflow);
    }, [menuTitle, isExpanded]);

    const styles = {
        messageBoxStyle: {
            ...debugBorder('yellow'),
            width: '100%',
            display: 'flex',
            padding: '0.3rem 0.5rem',
            gap: '0.5rem',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            '& > *:nth-of-type(2), & > *:last-of-type': { pointerEvents: 'auto' },
            borderRadius: '0.75rem',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            boxShadow: '0 0 12px rgba(0, 0, 0, 0.6)',
            position: 'relative',
        },
        messageBoxContent: {
            flex: '1',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            pointerEvents: 'auto',
            overflow: 'hidden',
            minWidth: 0,
            opacity: 1,
            transition: 'opacity 0.25s ease',
            '&:hover': {
                opacity: 1,
            },
        },
        spacerBox: {
            width: 'min(6%, 128px)',
            flexShrink: 0,
        },
        actionTrayContainer: {
            minWidth: 'min(6%, 128px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexShrink: 0,
            pointerEvents: 'auto',
        },
        centralPromptContainer: {
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            maxWidth: '100%',
            pointerEvents: 'auto',
        },
        promptStyle: {
            textAlign: 'center',
            fontSize: '1em',
            padding: '0.5rem',
            position: 'relative',
            overflow: 'visible',
            textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
            filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))',
        },
        expandButton: {
            position: 'absolute' as const,
            top: '0.15rem',
            left: '0.35rem',
            width: '1.4rem',
            height: '1.4rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.9em',
            cursor: 'pointer',
            background: 'rgba(0, 0, 0, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            borderRadius: '999px',
            color: '#fff',
            padding: 0,
            lineHeight: 1,
            boxShadow: '0 0 6px rgba(0,0,0,0.7)',
            zIndex: 2,
        },
    };

    return (
        <Box sx={styles.messageBoxStyle}>
            <Box sx={styles.spacerBox} />
            {hasOverflow && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsExpanded((prev) => !prev);
                    }}
                    style={styles.expandButton}
                >
                    {isExpanded ? '−' : '+'}
                </button>
            )}
            <Box sx={styles.messageBoxContent}>
                <Box sx={styles.centralPromptContainer}>
                    <Box sx={styles.promptStyle}>
                        {(() => {
                            const textStyle = {
                                textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
                                filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))',
                                maxWidth: '100%'
                            };

                            const textSpanStyle = {
                                pointerEvents: 'auto',
                                display: 'block',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '100%',
                                lineHeight: 1.1,
                                whiteSpace: 'normal',
                                maxHeight: isExpanded ? 'none' : '2.4em', // ~2 lines when collapsed
                            };

                            return (
                                <span ref={textRef} style={textSpanStyle as React.CSSProperties}>
                                    <FormattedText text={menuTitle} style={textStyle} />
                                </span>
                            );
                        })()}
                    </Box>
                </Box>

            </Box>
            <Box sx={styles.actionTrayContainer}>
                <CardActionTrayNew isChatFocused={isChatFocused} />
            </Box>
        </Box>
    );
};

export default MessageBoxCenter;

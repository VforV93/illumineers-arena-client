import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@mui/material';
import CardActionTray from './PlayerTray/CardActionTray';
import { debugBorder } from '@/app/_utils/debug';
import { useGame } from '@/app/_contexts/Game.context';
import FormattedText from '../../_sharedcomponents/FormattedText';
import { BlackTooltip } from '../../_sharedcomponents/Cards/BlackTooltip';


interface IMessageBoxProps {
    isChatFocused: boolean;
}

const MessageBox: React.FC<IMessageBoxProps> = ({ isChatFocused }) => {
    const { gameState, connectedPlayer } = useGame();
    const promptTitle = gameState?.players[connectedPlayer].promptState.promptTitle;
    const menuTitle = gameState?.players[connectedPlayer].promptState.menuTitle;

    const warning = gameState?.players[connectedPlayer]?.timeRemainingStatus === 'Warning';
    const danger = gameState?.players[connectedPlayer]?.timeRemainingStatus === 'Danger';

    const textRef = useRef<HTMLSpanElement>(null);
    const [isTruncated, setIsTruncated] = useState(false);

    useEffect(() => {
        const checkTruncation = () => {
            if (textRef.current) {
                setIsTruncated(textRef.current.scrollWidth > textRef.current.clientWidth);
            }
        };

        checkTruncation();
        window.addEventListener('resize', checkTruncation);
        return () => window.removeEventListener('resize', checkTruncation);
    }, [menuTitle]);

    const styles = {
        messageBoxStyle: {
            ...debugBorder('yellow'),
            display: 'flex',
            height: '10%',
            padding: '0.2rem',
            gap: '4px',
            alignItems: 'center',
        },
        messageBoxContent: {
            flex: '1',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            pointerEvents: 'none',
            overflow: 'hidden',
            minWidth: 0,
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
            pointerEvents: 'none',
        },
        promptStyle: {
            textAlign: 'center',
            fontSize: '1.2em',
            padding: '0.5rem',
            position: 'relative',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
            filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))',
        }
    };

    return (
        <Box sx={styles.messageBoxStyle}>
            <Box sx={styles.spacerBox} />
            <Box sx={styles.messageBoxContent}>
                <Box sx={styles.centralPromptContainer}>
                    <Box sx={styles.promptStyle}>
                        {(() => {
                            const textStyle = {
                                textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
                                filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: '100%'
                            };

                            const textContent = (
                                <span
                                    ref={textRef}
                                    style={{ pointerEvents: 'auto', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block', maxWidth: '100%', lineHeight: 'normal' }}
                                >
                                    <FormattedText text={menuTitle} style={textStyle} />
                                </span>
                            );

                            return isTruncated ? (
                                <BlackTooltip
                                    title={
                                        <span style={{ whiteSpace: 'pre-wrap', display: 'block', maxWidth: '300px' }}>
                                            <FormattedText text={menuTitle} />
                                        </span>
                                    }
                                    placement="bottom"
                                >
                                    {textContent}
                                </BlackTooltip>
                            ) : textContent;
                        })()}
                    </Box>
                </Box>

            </Box>
            <Box sx={styles.actionTrayContainer}>
                <CardActionTray isChatFocused={isChatFocused} danger={danger} warning={warning} />
            </Box>
        </Box>
    );
};

export default MessageBox;
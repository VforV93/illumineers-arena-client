import React from 'react';
import { Box, keyframes } from '@mui/material';
import CardActionTray from './PlayerTray/CardActionTray';
import { debugBorder } from '@/app/_utils/debug';
import { useGame } from '@/app/_contexts/Game.context';
import { AccessAlarm } from '@mui/icons-material';
import FormattedText from '../../_sharedcomponents/FormattedText';


interface IMessageBoxProps {
    isChatFocused: boolean;
}

const MessageBox: React.FC<IMessageBoxProps> = ({ isChatFocused }) => {
    const { gameState, connectedPlayer } = useGame();
    const promptTitle = gameState?.players[connectedPlayer].promptState.promptTitle;
    const menuTitle = gameState?.players[connectedPlayer].promptState.menuTitle;

    const warning = gameState?.players[connectedPlayer]?.timeRemainingStatus === 'Warning';
    const danger = gameState?.players[connectedPlayer]?.timeRemainingStatus === 'Danger';

    const styles = {
        messageBoxStyle: {
            ...debugBorder('yellow'),
            display: 'flex',
            height: '10%',
            padding: '0.2rem',
            gap: '4px',
        },
        messageBoxContent: {
            flex: '0 0 100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            zIndex: '1',
            width: '100%',
            pointerEvents: 'none',
        },
        actionTrayContainer: {
            // flex: '0 0 20%',
            // display: 'flex',
            position: 'absolute',
            right: '0',
            justifyContent: 'center',
            alignItems: 'center',
            width: '20%',
        },
        centralPromptContainer: {
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: '1',
            transition: 'left 0.3s ease-in-out',
            width: '100%',
            pointerEvents: 'none',
        },
        promptStyle: {
            textAlign: 'center',
            fontSize: '1.2em',
            padding: '0.5rem',
            position: 'relative',
            textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
            filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))',
            // border: !menuTitle ? 'none' : promptTitle ? '1px solid var(--initiative-blue)' : '1px solid var(--initiative-red)',
            // borderRadius: '20px',
            // boxShadow: !menuTitle ? 'none' : promptTitle ? '2px 2px 15px var(--initiative-blue), -2px -2px 15px var(--initiative-blue)' : '2px 2px 15px var(--initiative-red), -2px -2px 15px var(--initiative-red)',
        },
        promptShadow: {
            position: 'absolute',
            top: '22%',
            left: 0,
            width: '100%',
            height: '60%',
            zIndex: -1,
            background: 'rgba(0, 0, 0, 1)',
            filter: 'blur(10px)',
            WebkitFilter: 'blur(10px)'
        }
    };

    return (
        <Box sx={styles.messageBoxStyle}>
            <Box sx={styles.messageBoxContent}>
                <Box sx={styles.centralPromptContainer}>
                    <Box sx={styles.promptStyle}>
                        <FormattedText text={menuTitle} style={{
                            textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
                            filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))'
                        }} />
                        <Box sx={styles.promptShadow} />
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
'use client';

import { Box, IconButton, keyframes } from '@mui/material';
import { ChatBubbleOutline } from '@mui/icons-material';
import { useRef, useEffect, useState } from 'react';
import Inkwell from '../_subcomponents/PlayerTray/Inkwell';
import { useGame } from '@/app/_contexts/Game.context';
import { IChatEntry } from '../../_sharedcomponents/Chat/ChatTypes';
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';

interface PlayerCardTrayProps {
    trayPlayer: string;
    sidebarOpen: boolean;
    toggleSidebar: () => void;
}

const pulseBlue = keyframes`
0% {
  background: transparent;
  color: white;
}
50% {
  background: rgba(189, 198, 17, 0.6);
  box-shadow: 0 0 16px rgba(172, 220, 0, 0.7);
  color: white;
}
100% {
  background: transparent;
  color: white;
}
`;

export function PlayerCardTray({ trayPlayer, sidebarOpen, toggleSidebar }: PlayerCardTrayProps) {
    const { gameState, connectedPlayer } = useGame();
    const prevLastMessageDateRef = useRef<string | undefined>(undefined);
    const sidebarOpenRef = useRef(sidebarOpen);
    const [shouldAnimate, setShouldAnimate] = useState(false);

    const { playIncomingMessageSound } = useSoundHandler();

    // Keep ref in sync with current sidebarOpen value
    sidebarOpenRef.current = sidebarOpen;

    const opponentMessages = gameState?.messages?.filter((message: IChatEntry) => {
        if (Array.isArray(message.message) && message.message.length > 0) {
            const firstElement = message.message[0] as { type?: string, id?: string };
            return firstElement.type === 'playerChat' && firstElement.id !== trayPlayer;
        }
        return false;
    }) || [];

    const lastMessageDate = opponentMessages[opponentMessages.length - 1]?.date;

    // Track when lastMessageDate changes — play sound for every new opponent message
    useEffect(() => {
        if (lastMessageDate && lastMessageDate !== prevLastMessageDateRef.current) {
            prevLastMessageDateRef.current = lastMessageDate;
            if (!sidebarOpenRef.current) {
                setShouldAnimate(true);
            }
            playIncomingMessageSound();
        }
    }, [lastMessageDate]);

    // Stop animation when sidebar opens
    useEffect(() => {
        if (sidebarOpen) {
            setShouldAnimate(false);
        }
    }, [sidebarOpen]);

    if (!gameState || !gameState.players || !gameState.players[trayPlayer]) return null;

    const activePlayer = gameState.players[connectedPlayer].isActionPhaseActivePlayer;
    const phase = gameState.phase;

    const styles = {
        container: {
            display: 'flex',
            width: '100%',
            height: '100%', 
            position: 'relative',
            overflow: 'hidden',
            padding: '0.0 0.3rem',
        },
        playerTurnAura: {
            height: '10rem',
            position: 'absolute',
            width: '100%',
            bottom: '-10rem',
            boxShadow: activePlayer === true ? '0px -20px 35px var(--initiative-blue)' : phase === 'regroup' || phase === 'setup' ? '0px -15px 35px rgba(187, 169, 0, 255)' : 'none',
            transition: 'box-shadow .5s',
            left: '0',
            right: '0',
            marginInline: 'auto',
        },
        leftSection: {
            // width: '178px', // 32 * 4 = 128px (w-32)
            width: '15%',
            minWidth: '178px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            padding: '4px',
        },
        centerSection: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            marginTop: '0px', // As seen in the HTML
        },
        rightSection: {
            width: '128px', // 32 * 4 = 128px (w-32)
            minWidth: '128px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
        },
        controlsBox: {
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingRight: '2rem',
            alignItems: 'center',
        },
        controlButton: {
            color: '#9ca3af',
            animation: !sidebarOpen && shouldAnimate ? `${pulseBlue} 3s infinite ease-in-out` : 'none',

            '&:hover': {
                color: '#d1d5db',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
            },
        }
    };

    return (
        <>
            <Box sx={styles.playerTurnAura} />
            <Box sx={styles.container}>
                {/* Left Section - Inkwell */}
                <Box sx={styles.leftSection}>
                    <Inkwell trayPlayer={trayPlayer} />
                </Box>

                {/* Center Section - Player Hand */}
                <Box sx={styles.centerSection}>

                </Box>

                {/* Right Section - Controls */}
                <Box sx={styles.rightSection}>
                    <Box sx={styles.controlsBox}>
                        <IconButton sx={styles.controlButton} onClick={toggleSidebar}>
                            <ChatBubbleOutline />
                        </IconButton>
                    </Box>
                </Box>
            </Box>
        </>
    );
}

'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Box, Card, Typography } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { useRouter } from 'next/navigation'
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { Role } from '@/app/_utils/roleUtils';


const FoundGame: React.FC = () => {
    const { lobbyState, connectedPlayer, gameState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const opponentUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer) : null;

    // set opponent
    const titleOpponent = opponentUser ? opponentUser.username : null;
    const router = useRouter();
    const [countdownText, setCountdownText] = useState('Connecting...');

    const hasPlayedSoundRef = useRef(false);
    const { playFoundOpponentSound } = useSoundHandler();

    useEffect(() => {
        if (gameState) {
            router.push('/GameBoard');
        } else {
            setCountdownText(lobbyState.matchingCountdownText);
            router.push('/quickGame');
        }
    }, [router, gameState, lobbyState]);

    useEffect(() => {
        if (!hasPlayedSoundRef.current) {
            playFoundOpponentSound();
            hasPlayedSoundRef.current = true;
        }
    }, [playFoundOpponentSound]);

    // ------------------------STYLES------------------------//

    const styles = {
        searchBox: {
            width: '42rem',
            backgroundColor: '#122237',
            border: '3px solid #122237',
            borderRadius: '15px',
            padding: '30px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
        },
        connectingText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '600',
            fontSize: '2.0em',
            textAlign: 'center',
        },
        playerText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '600',
            fontSize: '1.5em',
            textAlign: 'center',
        },
        buttonsContainerStyle: {
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
        },
        readyImg: {
            width: '15px',
            height: '15px',
            backgroundImage: 'url(/ready.png)',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            marginTop: '7px',
            marginRight: '5px'
        },
        parentBoxStyling: {
            position:'absolute',
            display:'flex',
            width:'100%',
            justifyContent:'center'
        },
        CardSetContainerStyle:{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            width: '14.2rem',
            height: '12.1rem',
        },
        playersContainer:{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: '100%',
            height: '12.1rem',
            paddingLeft: '15px',
            marginTop:'20px'
        },
        baseParent:{
            display:'flex',
            justifyContent: 'center',
        }
    };

    return (
        <Card sx={styles.searchBox}>
            <Box>
                <Typography sx={styles.connectingText}>
                    Match found!
                </Typography>
                <Typography sx={styles.playerText}>{countdownText}</Typography>
            </Box>
            <Box sx={styles.playersContainer}>
                <Box sx={styles.CardSetContainerStyle}>
                    <PlayerAvatar 
                        avatar={connectedUser?.avatar} 
                        size={100}
                        role={connectedUser?.role as Role}
                    />
                    <Typography sx={{ ...styles.playerText, marginTop:'12px' }}>
                        {connectedUser?.username}
                    </Typography>
                </Box>
                <Typography sx={{ ...styles.connectingText, display:'flex',alignItems:'center' }}>
                    Vs
                </Typography>
                <Box sx={styles.CardSetContainerStyle}>
                    <PlayerAvatar 
                        avatar={opponentUser?.avatar} 
                        size={100}
                        role={opponentUser?.role as Role}
                    />
                    <Typography sx={{ ...styles.playerText, marginTop:'12px' }}>
                        {titleOpponent ?? 'Opponent'}
                    </Typography>
                </Box>
            </Box>
        </Card>
    );
};

export default FoundGame;
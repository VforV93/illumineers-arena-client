// Players.tsx
import React from 'react';
import { Card, Box, Typography, Avatar } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { ILobbyUserProps, IPlayersProps } from '../LobbyTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const Players: React.FC<IPlayersProps> = ({ isLobbyView }) => {
    // ------------------------STYLES------------------------//
    const { connectedPlayer, lobbyState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const opponentUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer) : null;


    // check unimplemeneted list for players cards
    const notImplementedList = connectedUser?.unimplementedCards ?? [];
    const isCardNotImplemented = (cardId: number | undefined) =>
        notImplementedList.some((item:ICardData) => item.id === cardId);

    // check unimplemeneted list for opponents cards
    const opponentNotImplementedList = opponentUser?.unimplementedCards ?? [];
    const isOpponentCardNotImplemented = (cardId: number | undefined) =>
        opponentNotImplementedList.some((item:ICardData) => item.id === cardId);

    const cardStyle = {
        borderRadius: '1.1em',
        borderColor: '#FFFFFF00',
        height:'100%',
        width: '100%',
        display: 'flex',
        flexDirection: isLobbyView ? 'column' : 'row',
        justifyContent: 'center',
        pt: '.8em',
        backgroundColor: '#00000080',
        backdropFilter: 'blur(30px)',
    };

    const typographyStyle = {
        fontSize: '2.0em',
        fontWeight: 'bold',
        color: 'white',
        ml: '30px',
        mb: '0px'
    };

    const lobbyLeaderBaseContainer = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        gap: '10px',
        padding: {
            xs: '0 1rem',
            lg: '0 2rem'
        }
    }
    const containerStyle = {
        height: '100%',
        minHeight: '100%',
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    };
    const rowStyle = {
        flexGrow: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        display: 'flex'
    };
    const titleTypographyStyle = {
        fontFamily: 'var(--font-barlow), sans-serif',
        fontWeight: '600',
        fontSize: '1.5em',
        textAlign: 'center',
        color: 'white',
    };
    const titleTypographyStyleOpponent = {
        fontFamily: 'var(--font-barlow), sans-serif',
        fontWeight: '600',
        fontSize: '1.5em',
        textAlign: 'center',
        color: 'white',
        opacity: '15%',
    }

    console.log('connectedUser', connectedUser);
    console.log('opponentUser', opponentUser);
    return (
        <Card sx={cardStyle}>
            <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Grid container direction="column" justifyContent="center" alignItems="center" sx={containerStyle}>
                    <Grid sx={rowStyle}>
                        <Box sx={lobbyLeaderBaseContainer}>
                            <Avatar src={`/lorcana/avatar/profile-${connectedUser?.avatar}.webp`} sx={{ width: '80px', height: '80px' }} />
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    ...titleTypographyStyle,
                                    ...(connectedUser?.ready && { color: 'green' })
                                }}
                            >
                                {connectedUser ? connectedUser.username : connectedPlayer}
                            </Typography>
                        </Box>
                    </Grid>
                    <Typography sx={{ fontSize: '2.0em', fontWeight: 'bold', color: 'white', textAlign: 'center' }}>vs</Typography>
                    <Grid sx={rowStyle}>
                        <Box sx={lobbyLeaderBaseContainer}>
                            <Avatar src={`/lorcana/avatar/profile-${opponentUser?.avatar}.webp`} sx={{ width: '80px', height: '80px' }} />
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    ...(opponentUser ? titleTypographyStyle : titleTypographyStyleOpponent),
                                    ...(opponentUser?.ready && { color: 'green' }),
                                }}
                            >
                                {opponentUser ? opponentUser.username : 'Opponent'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </Card>
    );
};

export default Players;

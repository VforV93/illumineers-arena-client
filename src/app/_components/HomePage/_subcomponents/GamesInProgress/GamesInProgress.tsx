import React from 'react';
import { Box, Typography } from '@mui/material';
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';

const GamesInProgress: React.FC = () => {
    const { data: gamesData, isPending, isError, error } = useOngoingGamesQuery();

    const styles = {
        headerBox: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            alignContent: 'center',
            mt: 1,
        },
        divider: {
            my: '.7em',

        },
        activeGamesNumber: {
            fontWeight: 400,
        },
    };

    const ongoingCount = gamesData?.numberOfOngoingGames ?? 0;
    const queueLength = gamesData?.queueLengths?.[0]?.length ?? 0;

    if (isError) {
        return (
            <Typography color="error">
                Failed to load games: {error?.message ?? 'Unknown error'}
            </Typography>
        );
    }

    return (
        <>
            <Box sx={styles.headerBox}>
                <Typography variant="h3">Games in Progress</Typography>
                <Typography variant="h3" sx={styles.activeGamesNumber}>
                    {isPending ? '…' : ongoingCount}
                </Typography>
            </Box>
            {/* <Divider sx={styles.divider} />
            <Box>
                {gamesData?.ongoingGames.map((match, index) => (
                    <PublicMatch key={index} match={match} />
                ))}
            </Box> */}
        </>
    );
};

export default GamesInProgress;

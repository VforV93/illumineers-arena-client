import React, { useEffect, useState } from 'react';
import { Box, Divider, Typography } from '@mui/material';
import PublicMatch from '../PublicMatch/PublicMatch';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';

interface GameCardData {
    id: string;
    isPrivate:boolean;
    player1Leader: ICardData;
    player1Base: ICardData;
    player2Leader: ICardData;
    player2Base: ICardData;
}

interface OngoingGamesData {
    numberOfOngoingGames: number;
    ongoingGames: GameCardData[];
}

const fetchOngoingGames = async (setGamesData: (games: OngoingGamesData | null) => void) => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/ongoing-games`);

        if (!response.ok) {
            throw new Error(`Failed to fetch ongoing games: ${response.status} ${response.statusText}`);
        }

        const fetchedData: OngoingGamesData = await response.json(); 
        fetchedData.ongoingGames.sort((a, b) => Number(a.isPrivate) - Number(b.isPrivate));
        setGamesData(fetchedData);
    } catch (err) {
        console.error('Error fetching ongoing games:', err);
        setGamesData(null); // Handle error case
    }
};


const GamesInProgress: React.FC = () => {
    const { data: gamesData, isPending, isError } = useOngoingGamesQuery();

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


    return (
        <div className="flex justify-between items-end content-center mt-2">
            <h3 className="text-lg font-semibold text-foreground">Games in Progress</h3>
            <span className="text-lg font-normal text-foreground">
                {(isError || isPending) ? '...' : ongoingCount}
            </span>
        </div>
    );
};

export default GamesInProgress;

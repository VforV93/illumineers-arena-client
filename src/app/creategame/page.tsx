'use client';

import React from 'react';
import { Box } from '@mui/material';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import CreateGameForm from '../_components/_sharedcomponents/CreateGameForm/CreateGameForm';
import { useDecksQuery } from '@/app/_hooks/queries';
import { useFavouriteDeck } from '@/app/_hooks/queries/deck/useFavouriteDeck';

const CreateGame: React.FC = () => {
    const { savedDecks } = useDecksQuery();
    const { favouriteDeck, setFavouriteDeck } = useFavouriteDeck(savedDecks as { deckID: string }[]);
    // ------------------------STYLES------------------------//

    const containerStyle = {
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
    };

    const formContainerStyle = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pt: '12em',
    };

    return (
        <Box sx={containerStyle}>
            <LorcanaBanner />
            <Box sx={formContainerStyle}>
                <CreateGameForm 
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
            </Box>
        </Box>
    );
};

export default CreateGame;

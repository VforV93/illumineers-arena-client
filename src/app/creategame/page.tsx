'use client';

import React from 'react';
import { Box } from '@mui/material';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import CreateGameForm from '../_components/_sharedcomponents/CreateGameForm/CreateGameForm';
import { useDecksQuery, useFavouriteDeck} from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';

const CreateGame: React.FC = () => {
    const { user } = useUser();
    const { savedDecks } = useDecksQuery({}, user?.role);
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

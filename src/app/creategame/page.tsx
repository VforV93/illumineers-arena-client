'use client';

import React from 'react';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import CreateGameForm from '../_components/_sharedcomponents/CreateGameForm/CreateGameForm';
import { useDecksQuery, useFavouriteDeck } from '@/app/_hooks/queries';

const CreateGame: React.FC = () => {
    const { savedDecks } = useDecksQuery();
    const { favouriteDeck, setFavouriteDeck } = useFavouriteDeck(savedDecks as { deckID: string }[]);

    return (
        <div className="h-screen flex flex-col relative overflow-hidden">
            <LorcanaBanner />
            <div className="flex flex-col items-center pt-[12em]">
                <CreateGameForm
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
            </div>
        </div>
    );
};

export default CreateGame;

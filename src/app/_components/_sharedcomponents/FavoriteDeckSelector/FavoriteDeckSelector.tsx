import React, { ChangeEvent } from 'react';
import {
    Box,
    FormControl,
    MenuItem,
    Typography
} from '@mui/material';
import StyledTextField from '../_styledcomponents/StyledTextField';
import { StoredDeck } from '../Cards/CardTypes';

interface IFavoriteDeckSelectorProps {
    savedDecks: StoredDeck[];
    favouriteDeck: string;
    setFavouriteDeck: (deckId: string) => void;
    labelTextStyle?: object;
    formControlStyle?: object;
}

const FavoriteDeckSelector: React.FC<IFavoriteDeckSelectorProps> = ({
    savedDecks,
    favouriteDeck,
    setFavouriteDeck,
    labelTextStyle = {
        mb: '.5em',
        color: 'white',
    },
    formControlStyle = {
        mb: '1rem',
    }
}) => {
    return (
        <FormControl fullWidth sx={formControlStyle}>
            <Typography variant="body1" sx={labelTextStyle}>Favorite Decks</Typography>
            <StyledTextField
                select
                value={favouriteDeck}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setFavouriteDeck(e.target.value)
                }
                placeholder="Favorite Decks"
            >
                {savedDecks.length === 0 ? (
                    <MenuItem value="" disabled>
                        No saved decks found
                    </MenuItem>
                ) : (
                    savedDecks.map((deck) => (
                        <MenuItem key={deck.deckID} value={deck.deckID}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {/* {deck.favourite ? '★ ' : ''} */}
                                    {deck.name}
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    {deck.ink_colors?.map((color, index) => (
                                        <Box
                                            key={color}
                                            sx={{
                                                width: '30px',
                                                height: '30px',
                                                backgroundImage: 'url(/lorcana/inks/' + color + '.svg)',
                                                backgroundSize: 'contain',
                                                backgroundRepeat: 'no-repeat',
                                                backgroundPosition: 'center',
                                                marginLeft: index > 0 ? '-8px' : 0,
                                                zIndex: deck.ink_colors.length - index,
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        </MenuItem>
                    ))
                )}
            </StyledTextField>
        </FormControl>
    );
};

export default FavoriteDeckSelector;


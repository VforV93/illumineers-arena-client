import React, { useState, ChangeEvent } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { IDeckData } from '@/app/_hooks/data/cards';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import StyledTextarea from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextarea';
import StyledTextField from '../_styledcomponents/StyledTextField';
import { useCardMapCheckQuery, useDecksQuery } from '@/app/_hooks/queries';

interface AddDeckDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: (deckData: IDeckData, deckLink: string) => void;
}
const AddDeckDialog: React.FC<AddDeckDialogProps> = ({
    open,
    onClose,
    onSuccess
}) => {
    const [deckList, setDeckList] = useState<string>('');
    const [deckTitle, setDeckTitle] = useState<string>('');
    const [errorModalOpen, setErrorModalOpen] = useState<boolean>(false);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');
    const [deckErrorSummary, setDeckErrorSummary] = useState<string | null>(null);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const { saveDeck } = useDecksQuery({ enabled: false });
    const { refetch: checkCardMap } = useCardMapCheckQuery({
        deckList,
        deckTitle,
        enabled: false,
    });


    const handleListSubmit = async () => {
        if (!deckList) return;
        try {
            const { data } = await checkCardMap();
            const [deckData, notFoundCards] = data || [];

            if ((notFoundCards && notFoundCards.length > 0) || (deckData && deckData.deck.length === 0)) {
                setDeckErrorSummary('Some cards were not found in the card map.');
                setErrorTitle('Card Not Found');
                setDeckErrorDetails({
                    [DeckValidationFailureReason.InvalidDeckData]: true,
                });
                setErrorModalOpen(true);
                return;
            }
            else if (deckData) {
                const deckID = await saveDeck(deckData, deckList);
                if (!deckID) {
                    throw new Error('There was an error when saving the deck to the server.');
                }
                deckData.deckID = deckID;
                onSuccess(deckData, deckTitle);
                // Reset form
                setDeckList('');
                setDeckTitle('');
                onClose();
            }
        } catch (error) {
            setDeckErrorDetails(undefined);
            if (error instanceof Error) {
                if (error.message.includes('403')) {
                    setDeckErrorSummary('Couldn\'t import. The deck is set to private');
                    setErrorTitle('Deck Validation Error');
                    setDeckErrorDetails({
                        [DeckValidationFailureReason.DeckSetToPrivate]: true,
                    });
                    setErrorModalOpen(true);
                } else if (error.message.includes('Deck already exists') || error.message.includes('409')) {
                    setErrorTitle('Deck Saving Error');
                    setDeckErrorSummary('Deck already exists');
                    setDeckErrorDetails('Deck already exists');
                    setErrorModalOpen(true);
                } else {
                    setErrorTitle('Deck Validation Error');
                    setDeckErrorSummary('Couldn\'t import. Deck is invalid.');
                    setErrorModalOpen(true);
                }
            } else {
                setErrorTitle('Server error');
                setDeckErrorSummary('Server error when saving deck to server.');
                setDeckErrorDetails('There was an error when saving deck to the server. Please contact the developer team on discord.');
                setErrorModalOpen(true);
            }
        }
    };

    if (!open) return null;

    // ----------------------Styles-----------------------------//
    const styles = {
        overlayStyle: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        dialogStyle: {
            padding: '2rem',
            borderRadius: '15px',
            border: '2px solid transparent',
            background: 'linear-gradient(#0F1F27, #030C13) padding-box, linear-gradient(to top, #30434B, #50717D) border-box',
            width: '500px',
            maxWidth: '90%',
            position: 'relative',
        },
        titleStyle: {
            color: 'white',
            fontSize: '1.25rem',
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '1.5rem',
        },
        closeButtonStyle: {
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            color: 'white',
        },
        inputContainerStyle: {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1rem',
        },
        textFieldContainerStyle: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
        },
        errorTextStyle: {
            color: 'var(--initiative-red)',
            fontSize: '0.875rem',
            marginTop: '0.25rem',
        },
    }
    return (
        <>
            <Box sx={styles.overlayStyle}>
                <Box sx={styles.dialogStyle}>
                    <IconButton
                        sx={styles.closeButtonStyle}
                        onClick={onClose}
                        aria-label="close"
                    >
                        <CloseIcon />
                    </IconButton>

                    <Typography sx={styles.titleStyle}>Add New Deck</Typography>

                    <Typography sx={{ color: 'white', marginBottom: '0.75rem' }}>
                        Copy paste list of cards from <b>Dreamborn.ink</b> deck.
                    </Typography>

                    <Box sx={styles.inputContainerStyle}>
                        <Box sx={styles.textFieldContainerStyle}>

                            <StyledTextField
                                style={{ marginBottom: '1rem' }}
                                value={deckTitle}
                                required
                                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                    setDeckTitle(e.target.value);
                                    setDeckErrorSummary(null);
                                }}
                                placeholder="Deck Title"
                                fullWidth
                            /> 
                            <StyledTextarea
                                rows={8}
                                value={deckList}
                                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
                                    setDeckList(e.target.value);
                                    setDeckErrorSummary(null);
                                }}
                                placeholder="4 Belle - Accomplished Mystic ..."
                                fullWidth
                            />

                            {deckErrorSummary && (
                                <Typography sx={styles.errorTextStyle}>
                                    {deckErrorSummary}
                                </Typography>
                            )}
                        </Box>
                        <PreferenceButton text={'Add Deck'} variant={'standard'} buttonFnc={handleListSubmit}/>
                    </Box>
                </Box>
            </Box>

            <ErrorModal
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorTitle}
                errors={deckErrorDetails}
            />
        </>
    );
};

export default AddDeckDialog;
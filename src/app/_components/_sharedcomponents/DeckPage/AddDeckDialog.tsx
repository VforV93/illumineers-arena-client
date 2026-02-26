import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { IDeckData } from '@/app/_hooks/data/cards';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppDialog } from '@/app/_components/ui/AppDialog';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppTextarea } from '@/app/_components/ui/AppTextarea';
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
                const deckID = await saveDeck(deckData);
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

    return (
        <>
            <AppDialog
                open={open}
                onOpenChange={(isOpen) => !isOpen && onClose()}
                title="Add New Deck"
                description={
                    <span className="text-muted-foreground flex items-center gap-1">
                        Copy paste list of cards from <strong><u>Dreamborn.ink</u></strong>
                        <a
                            href="https://dreamborn.ink"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open Dreamborn.ink in a new tab"
                            className="inline-flex items-center text-primary hover:underline"
                        >
                            <ExternalLink className="h-4 w-4" />
                        </a>
                        {' '}deck.
                    </span>
                }
                footer={
                    <>
                        <AppButton variant="secondary" onClick={onClose}>
                            Cancel
                        </AppButton>
                        <AppButton onClick={handleListSubmit} disabled={!deckList}>
                            Add Deck
                        </AppButton>
                    </>
                }
            >
                <div className="flex flex-col gap-4 py-2">
                    <AppInput
                        value={deckTitle}
                        onChange={(e) => {
                            setDeckTitle(e.target.value);
                            setDeckErrorSummary(null);
                        }}
                        placeholder="Deck Title"
                        label="Deck title"
                    />
                    <AppTextarea
                        rows={8}
                        value={deckList}
                        onChange={(e) => {
                            setDeckList(e.target.value);
                            setDeckErrorSummary(null);
                        }}
                        placeholder="4 Belle - Accomplished Mystic ..."
                        label="Deck list"
                        errorMessage={deckErrorSummary ?? undefined}
                    />
                </div>
            </AppDialog>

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
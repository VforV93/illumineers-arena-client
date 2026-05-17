import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/app/_components/ui/card';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps, ISetUpProps } from '@/app/_components/Lobby/LobbyTypes';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppCheckbox } from '@/app/_components/ui/AppCheckbox';
import {
    IDeckValidationFailures,
    DeckValidationFailureReason,
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import { DeckJSON, parseInputAsDeckData } from '@/app/_utils/checkJson';
import { useDecksQuery, useFavouriteDeck } from '@/app/_hooks/queries';
import FavoriteDeckSelector from '@/app/_components/_sharedcomponents/FavoriteDeckSelector';

const SetUpCard: React.FC<ISetUpProps> = ({ readyStatus, owner, onViewDeck }) => {
    const { lobbyState, connectedPlayer, sendLobbyMessage } = useGame();
    const [deckList, setDeckList] = useState<string>('');
    const [showTooltip, setShowTooltip] = useState(false);
    const [showLink, setshowLink] = useState(false)
    const [deckImportErrorsSeen, setDeckImportErrorsSeen] = useState(false);
    // In DeepTrouble co-op, Ursula occupies a seat from creation; skip her so the lobby
    // still treats it as "waiting for a human opponent" and surfaces the invite link.
    const ursulaUserId = lobbyState?.ursulaUserId ?? null;
    const opponentUser = lobbyState
        ? lobbyState.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer && u.id !== ursulaUserId)
        : null;
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const lobbyFormat = lobbyState ? lobbyState.gameFormat : null;

    const { savedDecks } = useDecksQuery();
    const { favouriteDeck, setFavouriteDeck } = useFavouriteDeck(savedDecks as { deckID: string }[]);
    const [saveDeck, setSaveDeck] = useState<boolean>(false);

    // For deck error display
    const [deckErrorSummary, setDeckErrorSummary] = useState<string | null>(null);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [displayError, setDisplayerror] = useState(false);
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [blockError, setBlockError] = useState(false);

    // ------------------------Additional functions------------------------//
    const handleStartGame = async () => {
        sendLobbyMessage(['startGameAsync']);
    };

    const handleLinkToggle = () => {
        setshowLink(!showLink);
    };

    const handleOnChangeDeck = async (deckIdOverride?: string) => {
        const activeFavouriteDeck = deckIdOverride ?? favouriteDeck;

        if ((!activeFavouriteDeck && !deckList) || readyStatus) return;
        let userDeck;
        setDeckImportErrorsSeen(false);
        if (activeFavouriteDeck) {
            const selectedDeck = (savedDecks as { deckID: string; deckJSON?: unknown }[]).find(
                (deck) => deck.deckID === activeFavouriteDeck
            );
            if (selectedDeck?.deckJSON && !deckList) {
                userDeck = selectedDeck?.deckJSON as unknown as DeckJSON;
            } else {
                userDeck = deckList;
            }
        } else {
            userDeck = deckList;
        }
        try {
            let deckData;
            const parsedInput = parseInputAsDeckData(userDeck);
            // if(parsedInput.type === 'url') {
            //     deckData = userDeck ? await fetchDeckData(userDeck, false) : null;
            //     if(favouriteDeck && deckData && !deckList) {
            //         deckData.deckID = favouriteDeck
            //     }
            // }else 
            if (parsedInput.type === 'json') {
                deckData = {
                    deck: parsedInput.data?.deck.map((card: { id: string; internal_name: string; count: number, type: string, variant_card_id?: string }) => ({
                        id: card.id,
                        internalName: card.internal_name,
                        count: card.count,
                        type: card.type,
                        variant_card_id: card.variant_card_id,
                    })),
                    ...(activeFavouriteDeck ? { deckID: activeFavouriteDeck } : {}),
                };
            } else {
                setDeckErrorSummary('Couldn\'t import. Deck is invalid or unsupported deckbuilder');
                setDeckErrorDetails('Incorrect deck format or unsupported deckbuilder.');
                setErrorModalOpen(true);
                return;
            }
            // save deck to local storage
            // if (saveDeck && deckData && deckList){
            //     try {
            //         if(user) {
            //             if(!await saveDeckToServer(deckData, deckList, user)){
            //                 throw new Error('Error saving the deck to server');
            //             }
            //         }else{
            //             saveDeckToLocalStorage(deckData, deckList);
            //         }
            //     }catch (err) {
            //         console.log(err);
            //         setDeckErrorSummary('Server error when saving deck to server.');
            //         setDeckErrorDetails('There was an error when saving deck to the server. Please contact the developer team on discord.');
            //         setErrorModalOpen(true);
            //     }
            // }

            sendLobbyMessage(['changeDeck', deckData])
        } catch (error) {
            setDisplayerror(true);
            setDeckErrorDetails(undefined);
            setErrorModalOpen(true)
            if (error instanceof Error) {
                if (error.message.includes('403')) {
                    setDeckErrorSummary('Couldn\'t import. The deck is set to private');
                    setDeckErrorDetails({
                        [DeckValidationFailureReason.DeckSetToPrivate]: true,
                    });
                } else {
                    setDeckErrorSummary('Couldn\'t import. Deck is invalid.');
                }
            }
            return;
        }
    };

    const handleFavouriteDeckChange = (deckId: string) => {
        setFavouriteDeck(deckId);
        void handleOnChangeDeck(deckId);
    };

    // Auto-load favourite deck once an opponent joins the lobby
    const hasAutoLoadedRef = useRef(false);
    useEffect(() => {
        if (
            opponentUser &&
            favouriteDeck &&
            !connectedUser?.deck &&
            !hasAutoLoadedRef.current &&
            !readyStatus
        ) {
            hasAutoLoadedRef.current = true;
            void handleOnChangeDeck(favouriteDeck);
        }
    }, [opponentUser, favouriteDeck, connectedUser?.deck, readyStatus]);

    // ------------------ Listen for changes to deckErrors ------------------ //
    useEffect(() => {
        // get error messages
        const deckErrors: IDeckValidationFailures = connectedUser?.deckErrors ?? [];
        const temporaryErrors: IDeckValidationFailures = connectedUser?.importDeckErrors ?? [];
        if ((!deckErrors || Object.entries(deckErrors).length === 0) && (!temporaryErrors || Object.entries(temporaryErrors).length === 0)) {
            // No validation errors => clear any old error states
            setDeckErrorSummary(null);
            setDeckErrorDetails(undefined);
            setErrorModalOpen(false);
            setDisplayerror(false);
            setBlockError(false);
            return;
        }


        // Determine if a blocking error exists (ignoring NotImplemented and temporary errors)
        // we want two errors that won't trigger the

        if (deckErrors && Object.keys(deckErrors).length > 0) {
            // Show a short inline error message and store the full list
            setDisplayerror(true);
            setDeckErrorSummary('Deck is invalid.');
            setDeckErrorDetails(deckErrors);
            setBlockError(true);

            // Check if any errors other than the specified ones exist
            const hasOtherErrors = Object.keys(deckErrors).some(key =>
                key !== DeckValidationFailureReason.MinMainboardSizeNotMet &&
                key !== DeckValidationFailureReason.MaxSideboardSizeExceeded
            );

            // Only open modal if there are validation errors besides the two excluded types
            if (hasOtherErrors) {
                setErrorModalOpen(true);
            } else {
                setErrorModalOpen(false);
            }
        } else {
            setDeckErrorSummary(null);
            setDeckErrorDetails(undefined);
            setErrorModalOpen(false);
            setDisplayerror(false);
            setBlockError(false);
        }
        if (temporaryErrors && !deckImportErrorsSeen) {
            // Only 'notImplemented' or no errors => clear them out
            setDisplayerror(true);
            setDeckErrorSummary('Couldn\'t import. Deck is invalid.');
            setDeckErrorDetails(temporaryErrors);
            setErrorModalOpen(true);
        }
    }, [connectedUser, deckImportErrorsSeen]);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(lobbyState.connectionLink)
            .then(() => {
                setShowTooltip(true);
                // Hide the tooltip after 1 second
                setTimeout(() => setShowTooltip(false), 1000);
            })
            .catch(err => console.error('Failed to copy link', err));
    };

    return (
        <Card className="flex flex-col rounded-[1.1em] border-0 bg-black/50 p-5 pb-5 backdrop-blur-[30px]">
            <h2 className="self-start text-2xl font-extrabold text-white">Set Up</h2>

            {!opponentUser ? (
                <CardContent className="px-5 py-0">
                    <div className="flex items-center justify-center">
                        <p className="mt-1.5 text-lg font-medium">Waiting for an opponent to join</p>
                    </div>
                    <div className="mt-4 flex justify-center gap-2">
                        <input
                            readOnly
                            className="flex-1 rounded-md border border-input bg-white/10 px-3 py-2 text-white placeholder:text-white/80"
                            value={lobbyState ? lobbyState.connectionLink : ''}
                        />
                        <div className="relative">
                            <AppButton size="lg" variant="secondary" onClick={handleCopyLink} className="min-w-[9rem]">
                                Copy Invite Link
                            </AppButton>
                            {showTooltip && (
                                <span
                                    role="status"
                                    className="absolute -top-8 left-1/2 -translate-x-1/2 rounded bg-primary px-2 py-1 text-xs text-primary-foreground"
                                >
                                    Copied!
                                </span>
                            )}
                        </div>
                    </div>
                </CardContent>
            ) : (
                <>
                    {readyStatus && opponentUser.ready && owner ? (
                        <>
                            <div className="flex items-center justify-center gap-2">
                                {readyStatus ? (
                                    <span className="mt-1.5 relative h-4 w-4 shrink-0" aria-hidden>
                                        <span className="absolute inset-0.5 animate-ping rounded-full border border-green-400 bg-transparent" />
                                        <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-green-400" />
                                    </span>
                                ) : (
                                    <span className="mt-1.5 relative h-4 w-4 shrink-0" aria-hidden>
                                        <span className="absolute inset-0 rounded-full bg-gray-400/20" />
                                        <span className="absolute inset-0 rounded-full border-2 border-dashed border-gray-300/60" />
                                    </span>
                                )}
                                <p className="mt-1.5 text-lg font-medium">Both players are ready.</p>
                            </div>
                            <div className="flex w-full justify-center gap-2 pt-2">
                                <AppButton onClick={() => handleStartGame()}>Start Game</AppButton>
                                <AppButton
                                    variant="secondary"
                                    onClick={() => sendLobbyMessage(['setReadyStatus', !readyStatus])}
                                >
                                    {readyStatus ? 'Unready' : 'Ready'}
                                </AppButton>
                            </div>
                        </>
                    ) : connectedUser && connectedUser.deck ? (
                        <div className="flex w-full items-center justify-center gap-2 pt-2">
                            {readyStatus ? (
                                <span className="mt-1.5 relative h-4 w-4 shrink-0" aria-hidden>
                                    <span className="absolute inset-0.5 animate-ping rounded-full border border-green-400 bg-transparent" />
                                    <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-green-400" />
                                </span>
                            ) : (
                                <span className="mt-1.5 relative h-4 w-4 shrink-0" aria-hidden>
                                    <span className="absolute inset-0 rounded-full bg-gray-400/20" />
                                    <span className="absolute inset-0 rounded-full border-2 border-dashed border-gray-300/60" />
                                </span>
                            )}
                            <AppButton
                                disabled={blockError}
                                onClick={() => sendLobbyMessage(['setReadyStatus', !readyStatus])}
                            >
                                {readyStatus ? 'Unready' : 'Ready'}
                            </AppButton>
                        </div>
                    ) : (
                        <p className="text-foreground">Please import a deck</p>
                    )}
                </>
            )}

            {lobbyState && (
                <>
                    {savedDecks && !showLink ? (
                        <FavoriteDeckSelector
                            savedDecks={savedDecks as any}
                            favouriteDeck={favouriteDeck}
                            setFavouriteDeck={handleFavouriteDeckChange}
                            className="mt-4"
                        />
                    ) : (
                        <>
                            {savedDecks && (
                                <div className="mt-4 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleLinkToggle}
                                        className="cursor-pointer text-[lightblue] underline"
                                    >
                                        Use Favorites Deck
                                    </button>
                                </div>
                            )}
                            <p className="mt-4 mb-2 text-white">
                                <a
                                    href="https://www.swustats.net/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[lightblue] hover:underline"
                                >
                                    SWU Stats
                                </a>{' '}
                                /{' '}
                                <a
                                    href="https://www.swudb.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[lightblue] hover:underline"
                                >
                                    SWUDB
                                </a>{' '}
                                /{' '}
                                <a
                                    href="https://sw-unlimited-db.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[lightblue] hover:underline"
                                >
                                    SW-Unlimited-DB
                                </a>{' '}
                                Deck Link <br />
                                OR paste deck JSON directly
                            </p>
                            <AppInput
                                type="text"
                                disabled={readyStatus}
                                value={deckList}
                                onChange={(e) => {
                                    setDeckList(e.target.value);
                                    if (connectedUser?.deckErrors && Object.keys(connectedUser.deckErrors).length > 0) {
                                        setDisplayerror(true);
                                        setDeckErrorSummary('Deck is invalid.');
                                        setDeckErrorDetails(connectedUser.deckErrors);
                                    } else {
                                        setDisplayerror(false);
                                        setDeckErrorSummary(null);
                                        setDeckErrorDetails(undefined);
                                    }
                                }}
                                errorMessage={displayError ? deckErrorSummary ?? undefined : undefined}
                            />
                            <label className="mt-4 flex cursor-pointer items-center gap-2 text-base text-white">
                                <AppCheckbox
                                    checked={saveDeck}
                                    onCheckedChange={(checked) => setSaveDeck(checked === true)}
                                />
                                Save Deck List
                            </label>
                        </>
                    )}
                    {(displayError || blockError) && (
                        <p className="mt-2 text-sm text-destructive">
                            {deckErrorSummary}{' '}
                            {deckErrorDetails && (
                                <button
                                    type="button"
                                    onClick={() => setErrorModalOpen(true)}
                                    className="cursor-pointer text-[var(--selection-red)] underline decoration-[var(--initiative-red)]"
                                >
                                    Details
                                </button>
                            )}
                        </p>
                    )}
                    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <AppButton
                            type="button"
                            onClick={onViewDeck}
                            variant="secondary"
                        >
                            View Deck
                        </AppButton>
                        {(!savedDecks || showLink) && (
                            <AppButton
                                type="button"
                                onClick={() => handleOnChangeDeck()}
                                disabled={readyStatus}
                            >
                                Import Deck
                            </AppButton>
                        )}
                    </div>
                </>
            )}
            {deckErrorDetails && (
                <ErrorModal
                    title="Deck Validation Error"
                    open={errorModalOpen}
                    onClose={() => {
                        setErrorModalOpen(false);
                        setDeckImportErrorsSeen(true);
                    }}
                    errors={deckErrorDetails}
                    format={lobbyFormat}
                />
            )}
        </Card>
    );
};

export default SetUpCard;

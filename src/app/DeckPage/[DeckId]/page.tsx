'use client';
import React, { useEffect, useMemo, useState } from 'react';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { AppTabs } from '@/app/_components/ui/AppTabs/AppTabs';
import { DeckStatsTab } from '@/app/_components/DeckPage/DeckStats/DeckStatsTab';
import { useParams, useRouter } from 'next/navigation';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import {
    useCardVariantMapQuery,
    useVariantPreferences,
    useDeckQuery,
    useCardMapQuery,
    useDecksQuery,
    useImplementedCardsQuery,
    useRestoreDeckMutation,
} from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardContent } from '@/app/_components/ui/card';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/app/_components/ui/dialog';
import { AppDialog } from '@/app/_components/ui/AppDialog';
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from '@/app/_components/ui/combobox';
import { IDeckCard } from '@/app/_hooks/data/cards';
import { generateDeterministicDeckID } from '@/app/_utils/DeckStorageUtils';
import { Pencil, RotateCcw, Star } from 'lucide-react';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import PreviewCardWithVariant from '@/app/_components/_sharedcomponents/Cards/PreviewCardWithVariant';
import { LorcanaGameFormat } from '@/app/_constants/constants';
import { FormatBadge } from '@/app/_components/ui/badge';
import { BlackTooltip } from '@/app/_components/_sharedcomponents/Cards/BlackTooltip';
import { Rarity } from '@/app/_components/_sharedcomponents/Cards/HoloUtils';

const DeckDetails: React.FC = () => {
    const router = useRouter();
    const params = useParams();
    const deckId = params?.DeckId as string;
    const { user } = useUser();
    // Variant map query
    const { data: variantMap = [], isLoading: variantMapLoading } = useCardVariantMapQuery(user?.role);

    // User's variant preferences (query + mutation)
    const { data: userVariantPreferences, saveVariantPreference: saveVariantPreferenceMutation } = useVariantPreferences(user?.role);

    // error handling
    const [errorModalOpen, setErrorModalOpen] = useState(false);

    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);

    // Single-deck query for this page
    const {
        deck,
        isLoading: deckLoading,
        error: deckError,
    } = useDeckQuery(deckId);

    // Card map + deck mutations for editing
    const { data: cardMap = [] } = useCardMapQuery();

    // Tab state — declared before useDecksQuery so we can defer the saved-decks
    // fetch until the Stats tab is actually opened.
    const [activeTab, setActiveTab] = useState('deck');

    const { saveDeck, editDeck, toggleFavorite, savedDecks } = useDecksQuery({
        enabled: activeTab === 'stats',
    });

    // Implemented cards and filters for add-card panel
    const {
        implementedCards = [],
        filteredCards,
        availableSets,
        setFilter,
        setSetFilter,
        typeFilter,
        setTypeFilter,
        selectedInkColors,
        setSelectedInkColors,
    } = useImplementedCardsQuery();

    // Lightweight deck list for multi-deck stats aggregation
    const userDeckList = useMemo(
        () => (savedDecks || []).map((d) => ({
            id: d.deckID,
            name: d.name,
            inkColors: d.ink_colors || [],
            cards: (d.deckJSON || []).map((c) => ({ name: c.internal_name, count: c.count })),
        })),
        [savedDecks]
    );

    // Editing state
    const [isEditMode, setIsEditMode] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [unimplementedDialogOpen, setUnimplementedDialogOpen] = useState(false);
    const [editedDeckCards, setEditedDeckCards] = useState<IDeckCard[]>([]);
    const [originalDeckCards, setOriginalDeckCards] = useState<IDeckCard[]>([]);
    const [selectedImplementedCardId, setSelectedImplementedCardId] = useState<string | null>(null);
    const [editedDeckName, setEditedDeckName] = useState('');

    // Local save state
    const [isSaving, setIsSaving] = useState(false);
    const [editValidationError, setEditValidationError] = useState<string | null>(null);

    // Favourite state — synced from server, toggled locally for immediate feedback
    const [isFavourite, setIsFavourite] = useState(false);
    useEffect(() => {
        if (deck) setIsFavourite(deck.deck.favourite || false);
    }, [deck]);

    // Handle errors from the single-deck hook
    useEffect(() => {
        if (deckError) {
            setErrorModalOpen(true);
            if (deckError.includes('403')) {
                setDeckErrorDetails({
                    [DeckValidationFailureReason.DeckSetToPrivate]: true,
                });
            } else {
                setDeckErrorDetails('Couldn\'t import. Deck is invalid.');
            }
        }
    }, [deckError]);

    // Initialize editing state when deck loads
    useEffect(() => {
        if (!deck) return;
        const deckCards = deck.deck.deckJSON || [];
        setOriginalDeckCards(deckCards);
        setEditedDeckCards(deckCards);
        setEditedDeckName(deck.deck.name);
    }, [deck]);

    // Keep selected card in sync with filtered list
    useEffect(() => {
        if (!selectedImplementedCardId) return;
        const exists = filteredCards.some((card) => card.id === selectedImplementedCardId);
        if (!exists) {
            setSelectedImplementedCardId(null);
        }
    }, [filteredCards, selectedImplementedCardId]);

    const currentDeckCards: IDeckCard[] = isEditMode
        ? editedDeckCards
        : deck?.deck.deckJSON ?? [];

    const displayCardCount =
        currentDeckCards.reduce(
            (sum: number, item: { count: number }) => sum + (item.count || 0),
            0,
        ) ?? 0;

    const displayInkColors = useMemo(() => {
        const colors = new Set<string>();
        currentDeckCards.forEach((card) => {
            (card.ink_colors || []).forEach((color) => colors.add(color));
        });
        return Array.from(colors);
    }, [currentDeckCards]);

    const isBuiltInDeck = deck?.deck?.isBuiltInDeck ?? false;
    const isDeleted = deck?.isDeleted === true;

    const restoreMutation = useRestoreDeckMutation();

    const deckFormats: LorcanaGameFormat[] = useMemo(() => {
        if (!deck) return [];
        const rawFormat = (deck.deck.gameFormats && deck.deck.gameFormats.length > 0) ? deck.deck.gameFormats : [LorcanaGameFormat.Invalid];
        return Array.isArray(rawFormat) ? rawFormat : [rawFormat];
    }, [deck]);

    const implementedCardIds = useMemo(
        () => new Set(implementedCards.map((card) => card.id)),
        [implementedCards],
    );

    const unimplementedCardsInDeck = useMemo(
        () =>
            currentDeckCards
                .filter((card) => !implementedCardIds.has(card.id))
                .map((card) => ({
                    id: card.id,
                    name: card.internal_name,
                })),
        [currentDeckCards, implementedCardIds],
    );

    const deckWithUnimplemented = deck
        ? {
            ...deck,
            deck: {
                ...deck.deck,
                deckJSON: currentDeckCards,
                ink_colors: displayInkColors,
            },
            unimplementedCards: unimplementedCardsInDeck,
        }
        : undefined;

    const selectedCardOption = useMemo(
        () =>
            filteredCards.find((card) => card.id === selectedImplementedCardId) ||
            null,
        [filteredCards, selectedImplementedCardId],
    );

    const onCloseError = () => {
        setErrorModalOpen(false);
        router.push('/DeckPage');
    }

    const handleVariantChange = async (cardId: string, newVariantId: string, rarity: Rarity) => {
        try {
            await saveVariantPreferenceMutation.mutateAsync({
                cardId,
                variantCardId: newVariantId,
                rarity,
            });
            // The mutation will automatically invalidate and refetch preferences
        } catch (error) {
            console.error('Failed to save variant preference:', error);
        }
    }

    const handleToggleFavourite = async () => {
        const newValue = !isFavourite;
        setIsFavourite(newValue);
        try {
            await toggleFavorite(deckId, newValue);
        } catch (error) {
            setIsFavourite(!newValue);
            console.error('Failed to toggle favourite:', error);
        }
    };

    const handleEditDeck = () => {
        setIsEditMode(true);
    };

    const handleRemoveCard = (cardId: string) => {
        setEditedDeckCards((prev) => prev.filter((card) => card.id !== cardId));
    };

    const handleIncrementCard = (cardId: string, maxCount: number = 4) => {
        setEditedDeckCards((prev) =>
            prev.map((card) =>
                card.id === cardId && (card.count || 0) < maxCount
                    ? { ...card, count: (card.count || 0) + 1 }
                    : card,
            ),
        );
    };

    const handleDecrementCard = (cardId: string) => {
        setEditedDeckCards((prev) =>
            prev.map((card) => {
                if (card.id !== cardId) return card;
                const currentCount = card.count || 0;
                if (currentCount <= 1) {
                    return { ...card, count: 1 };
                }
                return { ...card, count: currentCount - 1 };
            }),
        );
    };

    const handleAddSelectedImplementedCard = () => {
        if (!selectedCardOption) return;
        setEditedDeckCards((prev) => {
            const existing = prev.find((card) => card.id === selectedCardOption.id);
            if (existing) {
                if ((existing.count || 0) >= 4) {
                    return prev;
                }
                return prev.map((card) =>
                    card.id === selectedCardOption.id
                        ? { ...card, count: (card.count || 0) + 1 }
                        : card,
                );
            }

            const mapEntry = cardMap.find((entry) => entry.id === selectedCardOption.id);
            if (!mapEntry) {
                return prev;
            }

            const newCard: IDeckCard = {
                id: mapEntry.id,
                internal_name: mapEntry.internal_name,
                count: 1,
                ink_colors: mapEntry.ink_colors,
                type: mapEntry.type,
            };

            return [...prev, newCard];
        });
    };

    const handleDiscardClick = () => {
        setEditedDeckCards(originalDeckCards);
        if (deck) {
            setEditedDeckName(deck.deck.name);
        }
        setEditValidationError(null);
        setIsEditMode(false);
        setIsEditDialogOpen(false);
    };

    const handleSaveClick = async () => {
        if (!deck) return;
        if (displayCardCount < 60) {
            setEditValidationError('Deck must have at least 60 cards before it can be saved.');
            return;
        }
        if (displayInkColors.length > 2) {
            setEditValidationError('Deck must have at most 2 ink colors before it can be saved.');
            return;
        }
        try {
            setIsSaving(true);
            setEditValidationError(null);

            const updatedDeckCards = editedDeckCards;
            const inkColors = Array.from(
                new Set(updatedDeckCards.flatMap((card) => card.ink_colors)),
            );
            const name = editedDeckName || deck.deck.name;
            const contentDeckId = generateDeterministicDeckID(updatedDeckCards);

            // Edit existing deck: backend returns 409 for no changes/duplicate; noThrowForStatuses avoids error overlay
            const result = await editDeck(deck.id, {
                name,
                deckJSON: updatedDeckCards,
                contentDeckId,
                ink_colors: inkColors,
            });

            if (!result.success) {
                setDeckErrorDetails(result.message);
                setErrorModalOpen(true);
                return;
            }

            setOriginalDeckCards(updatedDeckCards);
            setIsEditMode(false);
            setIsEditDialogOpen(false);
            router.push(`/DeckPage/${result.deckId}`);
        } catch (error) {
            console.error('Failed to save deck:', error);
            const message = error instanceof Error ? error.message : 'Couldn\'t save deck. Please try again later.';
            setDeckErrorDetails(message);
            setErrorModalOpen(true);
        } finally {
            setIsSaving(false);
        }
    };

    const handleInkColorToggle = (color: 'amber' | 'emerald' | 'amethyst' | 'ruby' | 'sapphire' | 'steel') => {
        setSelectedInkColors((prev) =>
            prev.includes(color as any)
                ? prev.filter((c) => c !== (color as any))
                : [...prev, color as any],
        );
    };

    const hasUnimplementedCards = (deck?.unimplementedCards?.length ?? 0) > 0;

    const cardCountWarning = isEditMode && displayCardCount < 60;
    const cardCountTooltipMessage = cardCountWarning
        ? `This deck has only ${displayCardCount} cards. Most formats require at least 60 and cannot be saved yet.`
        : null;

    const inkColorsAlert =
        isEditMode && displayInkColors.length > 2
            ? (
                <p className="text-xs text-yellow-400 text-center">
                    This deck has {displayInkColors.length} ink colors. Most formats allow at most 2 and it cannot be saved yet.
                </p>
            )
            : null;

    const hasEditWarnings = Boolean(inkColorsAlert);
    const editWarningsBlock = hasEditWarnings ? (
        <div className="w-full flex flex-col gap-1 mb-2 p-2 rounded-lg bg-muted/60 border border-yellow-500/40">
            {inkColorsAlert}
        </div>
    ) : null;

    const newCardIds = useMemo(
        () => {
            const originalIds = new Set(originalDeckCards.map((card) => card.id));
            return editedDeckCards
                .filter((card) => !originalIds.has(card.id))
                .map((card) => card.id);
        },
        [editedDeckCards, originalDeckCards],
    );

    const renderEditControls = () => (
        <>
            <div className="flex flex-wrap gap-4 items-start">
                <div className="flex flex-col gap-2 min-w-[140px] flex-1">
                    <h3 className="text-sm font-semibold text-foreground">
                        Set filter
                    </h3>
                    <AppSelect
                        value={setFilter}
                        onValueChange={(value) => setSetFilter(value)}
                        placeholder="Set"
                        options={[
                            { value: 'All', label: 'All' },
                            ...availableSets
                                .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
                                .map((set) => ({
                                    value: set.label,
                                    label: set.name,
                                })),
                        ]}
                        className="w-full"
                    />
                </div>
                <div className="flex flex-col gap-2 min-w-[140px] flex-1">
                    <h3 className="text-sm font-semibold text-foreground">
                        Card type
                    </h3>
                    <AppSelect
                        value={typeFilter}
                        onValueChange={(value) => setTypeFilter(value)}
                        placeholder="Type"
                        options={[
                            { value: 'All', label: 'All' },
                            { value: 'character', label: 'Characters' },
                            { value: 'location', label: 'Locations' },
                            { value: 'item', label: 'Items' },
                            { value: 'action', label: 'Actions' },
                            { value: 'song', label: 'Songs' },
                        ]}
                        className="w-full"
                    />
                </div>
                <div className="flex flex-col gap-2 min-w-[200px]">
                    <h3 className="text-sm font-semibold text-foreground">
                        Ink colors
                    </h3>
                    <div className="flex flex-wrap items-center gap-1">
                        {(['amber', 'emerald', 'amethyst', 'ruby', 'sapphire', 'steel'] as const).map(
                            (color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => handleInkColorToggle(color)}
                                    className="h-9 w-9 rounded-full border-2 border-transparent bg-contain bg-center bg-no-repeat transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    style={{
                                        backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                        ...(selectedInkColors.includes(color)
                                            ? {
                                                filter:
                                                    'drop-shadow(0 0 2px rgba(255,255,255,0.9)) drop-shadow(0 0 4px rgba(255,255,255,0.8)) drop-shadow(0 0 8px rgba(255,255,255,0.6))',
                                            }
                                            : {}),
                                    }}
                                    title={color.charAt(0).toUpperCase() + color.slice(1)}
                                />
                            ),
                        )}
                    </div>
                </div>
                <div className="flex flex-col gap-2 min-w-[220px] flex-[1_1_260px]">
                    <span className="text-xs font-semibold text-muted-foreground">
                        Select card to add
                    </span>
                    <Combobox
                        items={filteredCards.slice(0, 200)}
                        value={selectedCardOption}
                        itemToStringValue={(card) => card.nameAndSubtitle}
                        onValueChange={(card) =>
                            setSelectedImplementedCardId(card ? card.id : null)
                        }
                    >
                        <ComboboxInput placeholder="Search or choose a card..." />
                        <ComboboxContent>
                            <ComboboxEmpty>No cards found.</ComboboxEmpty>
                            <ComboboxList>
                                {(card) => (
                                    <ComboboxItem key={card.id} value={card}>
                                        {card.nameAndSubtitle}
                                    </ComboboxItem>
                                )}
                            </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                    <div className="flex justify-end mt-2">
                        <AppButton
                            size="sm"
                            onClick={handleAddSelectedImplementedCard}
                            disabled={!selectedImplementedCardId}
                        >
                            Add to deck
                        </AppButton>
                    </div>
                </div>
            </div>
            {filteredCards.length > 0 && (
                <div className="w-full mt-4">
                    <span className="text-xs font-semibold text-muted-foreground">
                        All cards (filtered)
                    </span>
                    <div className="pt-4 flex flex-wrap gap-1 max-h-[320px] overflow-y-auto pr-1">
                        {filteredCards.slice(0, 200).map((card) => (
                            <button
                                key={card.id}
                                type="button"
                                onClick={() => setSelectedImplementedCardId(card.id)}
                                className="flex justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                <PreviewCardWithVariant
                                    type={card.types}
                                    count={1}
                                    url={s3CardImageURL(card)}
                                    cardId={card.id}
                                    size="sm"
                                    showCount={false}
                                    isNew={card.id === selectedImplementedCardId}
                                />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </>
    );

    return (
        <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="space-y-4">
                    {editWarningsBlock}
                    <div className="flex flex-row flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-col gap-2 items-start min-w-0">
                            <div className="flex items-center gap-2">
                                {isEditMode ? (
                                    <AppInput
                                        value={editedDeckName}
                                        onChange={(e) => setEditedDeckName(e.target.value)}
                                        placeholder="Deck name"
                                        className="text-[1.8rem] font-semibold leading-none tracking-tight h-auto py-1 px-2 -mx-2"
                                    />
                                ) : (
                                    <h3 className="mb-0 text-[1.8rem] font-semibold leading-none tracking-tight text-foreground">
                                        {deck?.deck.name}
                                    </h3>
                                )}
                                {!isBuiltInDeck && !isEditMode && !isDeleted && (
                                    <AppButton
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-yellow-400 hover:text-yellow-300"
                                        onClick={handleToggleFavourite}
                                        title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                                    >
                                        <Star className={`h-5 w-5 ${isFavourite ? 'fill-yellow-400' : ''}`} />
                                    </AppButton>
                                )}
                                {hasUnimplementedCards && (
                                    <button
                                        type="button"
                                        onClick={() => setUnimplementedDialogOpen(true)}
                                        className="w-6 h-6 flex-shrink-0 bg-contain bg-no-repeat bg-center cursor-pointer rounded focus:outline-none focus:ring-2 focus:ring-foreground/20"
                                        style={{ backgroundImage: 'url(/not-implemented.svg)' }}
                                        title="Unimplemented cards"
                                        aria-label="View unimplemented cards info"
                                    />
                                )}
                            </div>
                            {deckFormats.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1">
                                    {deckFormats.map((format) => (
                                        <FormatBadge
                                            key={format}
                                            format={format}
                                            fullLabel
                                            className="text-[10px]"
                                        />
                                    ))}
                                </div>
                            )}
                            <div className="flex items-center gap-1">
                                {displayInkColors.map((color, index) => (
                                    <div
                                        key={color}
                                        className="w-[45px] h-[45px] bg-contain bg-no-repeat bg-center"
                                        style={{
                                            backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                            marginLeft: index > 0 ? '-8px' : 0,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-3 flex-wrap">
                            {cardCountTooltipMessage ? (
                                <BlackTooltip title={cardCountTooltipMessage} placement="top">
                                    <p className="text-sm text-yellow-400 cursor-default">
                                        {displayCardCount} cards
                                    </p>
                                </BlackTooltip>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    {displayCardCount} cards
                                </p>
                            )}
                            {isDeleted ? (
                                <AppButton
                                    onClick={() => { if (deck) restoreMutation.mutate(deck); }}
                                    disabled={restoreMutation.isPending}
                                >
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    {restoreMutation.isPending ? 'Restoring...' : 'Restore deck'}
                                </AppButton>
                            ) : !isBuiltInDeck && (
                                !isEditMode ? (
                                    <AppButton onClick={handleEditDeck}>
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Edit deck
                                    </AppButton>
                                ) : (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="flex gap-2">
                                            <AppButton
                                                variant="secondary"
                                                onClick={handleDiscardClick}
                                                disabled={isSaving}
                                            >
                                                Discard
                                            </AppButton>
                                            <AppButton
                                                onClick={handleSaveClick}
                                                disabled={isSaving || displayCardCount < 60 || displayInkColors.length > 2}
                                            >
                                                {isSaving ? 'Saving...' : 'Save'}
                                            </AppButton>
                                        </div>
                                        <AppButton
                                            variant="ghost"
                                            onClick={() => setIsEditDialogOpen(true)}
                                        >
                                            <span className="mr-1 h-3 w-3 flex items-center justify-center text-success-foreground font-bold">＋</span>
                                            Add card
                                        </AppButton>
                                        {editValidationError && (
                                            <p className="text-xs text-destructive text-center max-w-[240px]">
                                                {editValidationError}
                                            </p>
                                        )}
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-4">
                    {isEditMode ? (
                        <>
                            {/* Desktop layout - edit mode */}
                            <div className="hidden md:flex gap-4 items-start">
                                <div className="flex-1 w-full flex justify-center overflow-auto">
                                    <DeckComponent
                                        mainDeck={deckWithUnimplemented || undefined}
                                        variantMap={variantMap}
                                        variantMapLoading={variantMapLoading}
                                        userVariantPreferences={userVariantPreferences}
                                        onVariantChange={handleVariantChange}
                                        role={user?.role}
                                        isEditMode={isEditMode && !isBuiltInDeck}
                                        onRemoveCard={handleRemoveCard}
                                        onIncrementCard={handleIncrementCard}
                                        onDecrementCard={handleDecrementCard}
                                        cardCountAlert={null}
                                        newCardIds={isEditMode && !isBuiltInDeck ? newCardIds : []}
                                    />
                                </div>
                            </div>
                            {/* Mobile layout - edit mode */}
                            <div className="md:hidden relative">
                                <div className="w-full flex justify-center overflow-auto">
                                    <DeckComponent
                                        mainDeck={deckWithUnimplemented || undefined}
                                        variantMap={variantMap}
                                        variantMapLoading={variantMapLoading}
                                        userVariantPreferences={userVariantPreferences}
                                        onVariantChange={handleVariantChange}
                                        role={user?.role}
                                        isEditMode={isEditMode && !isBuiltInDeck}
                                        onRemoveCard={handleRemoveCard}
                                        onIncrementCard={handleIncrementCard}
                                        onDecrementCard={handleDecrementCard}
                                        cardCountAlert={null}
                                        newCardIds={isEditMode && !isBuiltInDeck ? newCardIds : []}
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <AppTabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            tabs={[
                                {
                                    value: 'deck',
                                    label: 'Deck',
                                    content: (
                                        <>
                                            {/* Desktop layout */}
                                            <div className="hidden md:flex gap-4 items-start">
                                                <div className="flex-1 w-full flex justify-center overflow-auto">
                                                    <DeckComponent
                                                        mainDeck={deckWithUnimplemented || undefined}
                                                        variantMap={variantMap}
                                                        variantMapLoading={variantMapLoading}
                                                        userVariantPreferences={userVariantPreferences}
                                                        onVariantChange={handleVariantChange}
                                                        role={user?.role}
                                                        isEditMode={false}
                                                        onRemoveCard={handleRemoveCard}
                                                        onIncrementCard={handleIncrementCard}
                                                        onDecrementCard={handleDecrementCard}
                                                        cardCountAlert={null}
                                                        newCardIds={[]}
                                                    />
                                                </div>
                                            </div>
                                            {/* Mobile layout */}
                                            <div className="md:hidden relative">
                                                <div className="w-full flex justify-center overflow-auto">
                                                    <DeckComponent
                                                        mainDeck={deckWithUnimplemented || undefined}
                                                        variantMap={variantMap}
                                                        variantMapLoading={variantMapLoading}
                                                        userVariantPreferences={userVariantPreferences}
                                                        onVariantChange={handleVariantChange}
                                                        role={user?.role}
                                                        isEditMode={false}
                                                        onRemoveCard={handleRemoveCard}
                                                        onIncrementCard={handleIncrementCard}
                                                        onDecrementCard={handleDecrementCard}
                                                        cardCountAlert={null}
                                                        newCardIds={[]}
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    ),
                                },
                                ...(!isBuiltInDeck ? [{
                                    value: 'stats',
                                    label: 'Stats',
                                    content: (
                                        <DeckStatsTab
                                            deckId={deckId}
                                            deckName={deck?.deck.name ?? 'Deck'}
                                            deckCards={(deck?.deck.deckJSON ?? []).map((c) => ({ name: c.internal_name, count: c.count }))}
                                            userDecks={userDeckList}
                                        />
                                    ),
                                }] : []),
                            ]}
                        />
                    )}
                </CardContent>
            </Card>
            {isEditMode && !isBuiltInDeck && (
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogContent className="max-w-[1000px] w-full max-h-[85vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Add card</DialogTitle>
                        </DialogHeader>
                        <div className="mt-4 flex flex-col gap-4">
                            {renderEditControls()}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
            <AppDialog
                open={unimplementedDialogOpen}
                onOpenChange={setUnimplementedDialogOpen}
                title="Unimplemented cards"
                description="Some cards in this deck are not yet implemented in the game. You can still play with them, but they might not behave correctly in games. Join our Discord if you want to request specific cards to be implemented."
                footer={
                    <AppButton onClick={() => setUnimplementedDialogOpen(false)}>
                        OK
                    </AppButton>
                }
            >
                {null}
            </AppDialog>
            <ErrorModal
                open={errorModalOpen}
                onClose={onCloseError}
                title="Deck Error"
                errors={deckErrorDetails}
            />
        </PageContainer>
    );
};

export default DeckDetails;
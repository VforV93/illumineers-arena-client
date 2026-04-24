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
import { Clipboard, Loader2, Pencil, Plus, RotateCcw, Save, Star, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDecklistText } from '@/app/_utils/decklistFormat';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import PreviewCardWithVariant from '@/app/_components/_sharedcomponents/Cards/PreviewCardWithVariant';
import { LorcanaGameFormat } from '@/app/_constants/constants';
import { FormatBadge } from '@/app/_components/ui/badge';
import { BlackTooltip } from '@/app/_components/_sharedcomponents/Cards/BlackTooltip';
import { Rarity } from '@/app/_components/_sharedcomponents/Cards/HoloUtils';
import { IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

/** Initial batch size for the filtered card grid; combobox uses the full filtered list. */
const FILTERED_CARDS_GRID_PAGE_SIZE = 200;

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
        activeSetFilter,
        setActiveSetFilter,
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
    const [filteredCardsGridVisibleCount, setFilteredCardsGridVisibleCount] = useState(
        FILTERED_CARDS_GRID_PAGE_SIZE,
    );
    const [editedDeckName, setEditedDeckName] = useState('');

    useEffect(() => {
        if (isEditMode) {
            setActiveTab('deck');
        }
    }, [isEditMode]);

    // Local save state
    const [isSaving, setIsSaving] = useState(false);
    const [showDecklistCopied, setShowDecklistCopied] = useState(false);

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

    useEffect(() => {
        setFilteredCardsGridVisibleCount(FILTERED_CARDS_GRID_PAGE_SIZE);
    }, [activeSetFilter, typeFilter, selectedInkColors]);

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

    const handleVariantChange = async (cardId: string, newVariantId: string, rarity: Rarity, effect?: string) => {
        try {
            await saveVariantPreferenceMutation.mutateAsync({
                cardId,
                variantCardId: newVariantId,
                rarity,
                effect,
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

        const existing = editedDeckCards.find((card) => card.id === selectedCardOption.id);

        if (existing) {
            if ((existing.count || 0) >= 4) return;
            setEditedDeckCards((prev) =>
                prev.map((card) =>
                    card.id === selectedCardOption.id
                        ? { ...card, count: (card.count || 0) + 1 }
                        : card,
                ),
            );
            toast.success('Card added');
            return;
        }

        const mapEntry = cardMap.find((entry) => entry.id === selectedCardOption.id);
        if (!mapEntry) return;

        const newCard: IDeckCard = {
            id: mapEntry.id,
            internal_name: mapEntry.internal_name,
            count: 1,
            ink_colors: mapEntry.ink_colors,
            type: mapEntry.type,
        };

        setEditedDeckCards((prev) => [...prev, newCard]);
        toast.success('Card added');
    };

    const handleDiscardClick = () => {
        setEditedDeckCards(originalDeckCards);
        if (deck) {
            setEditedDeckName(deck.deck.name);
        }
        setIsEditMode(false);
        setIsEditDialogOpen(false);
    };

    const handleSaveClick = async () => {
        if (!deck) return;
        try {
            setIsSaving(true);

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
                const msg = result.message ?? '';
                if (/no changes to save/i.test(msg)) {
                    toast.info(msg);
                    return;
                }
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

    const handleInkColorToggle = (color: IInkColor) => {
        setSelectedInkColors((prev) =>
            prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
        );
    };

    const hasUnimplementedCards = (deck?.unimplementedCards?.length ?? 0) > 0;

    const cardCountWarning = isEditMode && displayCardCount < 60;
    const cardCountTooltipMessage = cardCountWarning
        ? `This deck has only ${displayCardCount} cards. Most constructed formats use at least 60 cards.`
        : null;

    const inkColorsAlert =
        isEditMode && displayInkColors.length > 2
            ? (
                <p className="text-xs text-yellow-400 text-center">
                    This deck has {displayInkColors.length} ink colors. Most constructed formats use at most 2.
                </p>
            )
            : null;

    const cardCountHint =
        isEditMode && displayCardCount < 60
            ? (
                <p className="text-xs text-yellow-400 text-center">
                    {displayCardCount} cards — most constructed formats use at least 60.
                </p>
            )
            : null;

    const hasEditWarnings = Boolean(inkColorsAlert || cardCountHint);
    const editWarningsBlock = hasEditWarnings ? (
        <div className="w-full flex flex-col gap-1 mb-2 p-2 rounded-lg bg-muted/60 border border-yellow-500/40">
            {cardCountHint}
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

    const decklistPlainText = useMemo(() => {
        if (!deck?.deck.deckJSON?.length) return '';
        return formatDecklistText(deck.deck.deckJSON, cardMap);
    }, [deck, cardMap]);

    const handleCopyDecklist = () => {
        if (!decklistPlainText) return;
        void navigator.clipboard
            .writeText(decklistPlainText)
            .then(() => {
                setShowDecklistCopied(true);
                setTimeout(() => { setShowDecklistCopied(false); }, 1000);
            })
            .catch((err) => { console.error('Failed to copy deck list', err); });
    };

    const renderEditControls = () => (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="flex shrink-0 flex-wrap gap-4 items-start">
                <div className="flex flex-col gap-2 min-w-[140px] flex-1">
                    <h3 className="text-sm font-semibold text-foreground">
                        Set filter
                    </h3>
                    <AppSelect
                        aria-label="Set filter"
                        value={activeSetFilter}
                        onValueChange={(value) => setActiveSetFilter(value)}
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
                        aria-label="Card type"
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
                        items={filteredCards}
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
                <div className="flex min-h-0 w-full flex-1 flex-col">
                    <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                        All cards (filtered)
                        {filteredCards.length > filteredCardsGridVisibleCount ? (
                            <span className="font-normal">
                                {' '}
                                — showing {filteredCardsGridVisibleCount} of {filteredCards.length}
                            </span>
                        ) : null}
                    </span>
                    <div className="flex min-h-0 flex-1 flex-wrap content-start justify-center gap-1 overflow-y-auto pt-4 pr-1">
                        {filteredCards.slice(0, filteredCardsGridVisibleCount).map((card) => (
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
                                    inkColors={card.inkColors}
                                    cardId={card.id}
                                    size="sm"
                                    containerClassName="w-20 md:w-32"
                                    showCount={false}
                                    isNew={card.id === selectedImplementedCardId}
                                    closePreviewOnScroll
                                />
                            </button>
                        ))}
                    </div>
                    {filteredCards.length > filteredCardsGridVisibleCount ? (
                        <div className="flex shrink-0 justify-center pt-2">
                            <AppButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                    setFilteredCardsGridVisibleCount((n) =>
                                        Math.min(n + FILTERED_CARDS_GRID_PAGE_SIZE, filteredCards.length),
                                    )
                                }
                            >
                                Show more (
                                {filteredCards.length - filteredCardsGridVisibleCount} remaining)
                            </AppButton>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );

    if (deckLoading) {
        return (
            <PageContainer>
                <div
                    className="flex min-h-[200px] w-full items-center justify-center"
                    role="status"
                    aria-live="polite"
                >
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden />
                    <span className="sr-only">Loading deck</span>
                </div>
            </PageContainer>
        );
    }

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
                        <div className="flex w-full min-w-0 max-w-md flex-col items-end gap-3 sm:ml-auto">
                            {cardCountTooltipMessage ? (
                                <BlackTooltip title={cardCountTooltipMessage} placement="top">
                                    <p className="text-right text-sm text-yellow-400 cursor-default">
                                        {displayCardCount} cards
                                    </p>
                                </BlackTooltip>
                            ) : (
                                <p className="text-right text-sm text-muted-foreground">
                                    {displayCardCount} cards
                                </p>
                            )}
                            {isDeleted && (
                                <AppButton
                                    onClick={() => { if (deck) restoreMutation.mutate(deck); }}
                                    disabled={restoreMutation.isPending}
                                >
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    {restoreMutation.isPending ? 'Restoring...' : 'Restore deck'}
                                </AppButton>
                            )}
                            {!isDeleted && !isEditMode && (
                                <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2">
                                    {!!decklistPlainText && (
                                        <div className="relative">
                                            <AppButton
                                                type="button"
                                                variant="secondary"
                                                onClick={handleCopyDecklist}
                                            >
                                                <Clipboard className="mr-2 h-4 w-4" />
                                                Copy decklist
                                            </AppButton>
                                            {showDecklistCopied && (
                                                <span
                                                    role="status"
                                                    className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-primary px-2 py-1 text-xs text-primary-foreground"
                                                >
                                                    Copied!
                                                </span>
                                            )}
                                        </div>
                                    )}
                                    {!isBuiltInDeck && (
                                        <AppButton onClick={handleEditDeck}>
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Edit deck
                                        </AppButton>
                                    )}
                                </div>
                            )}
                            {!isDeleted && isEditMode && !isBuiltInDeck && (
                                <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2">
                                    <AppButton
                                        type="button"
                                        variant="secondary"
                                        onClick={handleDiscardClick}
                                        disabled={isSaving}
                                    >
                                        <Undo2 className="mr-2 h-4 w-4 shrink-0" />
                                        Discard
                                    </AppButton>
                                    <AppButton
                                        type="button"
                                        variant="save"
                                        onClick={handleSaveClick}
                                        disabled={isSaving}
                                    >
                                        {isSaving ? (
                                            <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin" />
                                        ) : (
                                            <Save className="mr-2 h-4 w-4 shrink-0" />
                                        )}
                                        {isSaving ? 'Saving...' : 'Save'}
                                    </AppButton>
                                    <AppButton
                                        type="button"
                                        variant="secondary"
                                        onClick={() => setIsEditDialogOpen(true)}
                                    >
                                        <Plus className="mr-2 h-4 w-4 shrink-0" />
                                        Add cards
                                    </AppButton>
                                </div>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-4">
                    {(() => {
                        const effectiveEditMode = isEditMode && !isBuiltInDeck;
                        const deckContent = (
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
                                            isEditMode={effectiveEditMode}
                                            onRemoveCard={handleRemoveCard}
                                            onIncrementCard={handleIncrementCard}
                                            onDecrementCard={handleDecrementCard}
                                            cardCountAlert={null}
                                            newCardIds={effectiveEditMode ? newCardIds : []}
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
                                            isEditMode={effectiveEditMode}
                                            onRemoveCard={handleRemoveCard}
                                            onIncrementCard={handleIncrementCard}
                                            onDecrementCard={handleDecrementCard}
                                            cardCountAlert={null}
                                            newCardIds={effectiveEditMode ? newCardIds : []}
                                        />
                                    </div>
                                </div>
                            </>
                        );

                        if (isEditMode) return deckContent;

                        return (
                            <AppTabs
                                value={activeTab}
                                onValueChange={setActiveTab}
                                tabs={[
                                    {
                                        value: 'deck',
                                        label: 'Deck',
                                        content: deckContent,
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
                        );
                    })()}
                </CardContent>
            </Card>
            {isEditMode && !isBuiltInDeck && (
                <AppDialog
                    open={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    title="Add cards"
                    showCloseButton
                    className="max-w-4xl min-w-[90vw] flex max-h-[90vh] min-h-0 flex-col overflow-hidden"
                >
                    <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4">
                        {renderEditControls()}
                    </div>
                </AppDialog>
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
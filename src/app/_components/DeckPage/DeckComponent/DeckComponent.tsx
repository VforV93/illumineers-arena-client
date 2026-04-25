import React from 'react';
import { ICardData, IDeckDetailedData } from '../../_sharedcomponents/Cards/CardTypes';
import { IDeckCard } from '@/app/_hooks/data/cards';
import DeckScrollableBox from './DeckScrollableBox';
import PreviewCard from '../../_sharedcomponents/Cards/PreviewCard';
import PreviewCardWithVariant from '../../_sharedcomponents/Cards/PreviewCardWithVariant';
import { s3URLByServerCardData } from '@/app/_utils/s3Utils';
import { ICardVariantMap, IVariantPreferencesResponse } from '@/app/_hooks/data/variants';
import { Role } from '@/app/_utils/roleUtils';
import { Rarity } from '../../_sharedcomponents/Cards/CardTypes';

interface DeckComponentProps {
    mainDeck: IDeckDetailedData | undefined;
    variantMap?: ICardVariantMap;
    variantMapLoading?: boolean;
    userVariantPreferences?: IVariantPreferencesResponse | null;
    onVariantChange?: (cardId: string, newVariantId: string, rarity: Rarity, effect?: string) => void;
    role?: Role;
    isEditMode?: boolean;
    onRemoveCard?: (cardId: string) => void;
    onIncrementCard?: (cardId: string) => void;
    onDecrementCard?: (cardId: string) => void;
    cardCountAlert?: React.ReactNode;
    newCardIds?: string[];
}

const DeckComponent: React.FC<DeckComponentProps> = ({
    mainDeck,
    variantMap = [],
    variantMapLoading = false,
    userVariantPreferences = null,
    onVariantChange,
    role,
    isEditMode = false,
    onRemoveCard,
    onIncrementCard,
    onDecrementCard,
    cardCountAlert,
    newCardIds = [],
}) => {
    // ------------------------STYLES------------------------//
    const styles = {
        cardStyle: {
            borderRadius: '1.1em',
            height: '100%',
            minHeight: 0,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'transparent',
        },
        headerBoxStyle: {
            display: 'flex',
            height: '50px',
            width: '100%',
            justifyContent: 'space-between',
            position: 'sticky',
            top: '0',
            zIndex: 1,
        },
        titleTextStyle: {
            fontSize: '2em',
            fontWeight: 'bold',
            color: 'white',
        },
        deckSizeTextStyle: {
            fontSize: '2em',
            fontWeight: '400',
            color: 'white',
            mr: '.6em',
        },
        dividerStyle: {
            backgroundColor: '#fff',
            mt: '.5vh',
            mb: '0.5vh',
            alignSelf: 'center',
            height: '1px',
        },
        mainContainerStyle: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1em',
            padding: '1em',
            justifyContent: 'center',
            alignItems: 'center',
        },
    }

    const isCardNotImplemented = (cardId: string | undefined) =>
        mainDeck?.unimplementedCards?.some((item: { id: string; name: string }) => item.id === cardId);

    const newCardIdSet = React.useMemo(() => new Set(newCardIds), [newCardIds]);

    // Calculate the total counts from the decks.
    const deckCount = mainDeck?.deck.deckJSON.reduce(
        (sum: number, item: { count: number }) => sum + (item.count || 0),
        0
    ) ?? 0;

    // Group cards by type
    const groupCardsByType = (cards: IDeckCard[]) => {
        const grouped = cards.reduce((acc, card) => {
            const type = card.type.toLowerCase();
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(card);
            return acc;
        }, {} as Record<string, IDeckCard[]>);

        // Sort cards within each type by name
        Object.keys(grouped).forEach(type => {
            grouped[type].sort((a, b) => a.internal_name.localeCompare(b.internal_name));
        });

        return grouped;
    };

    const groupedCards = mainDeck?.deck.deckJSON ? groupCardsByType(mainDeck.deck.deckJSON) : {};

    // Define the order of card types to display
    const cardTypeOrder = ['character', 'action', 'item', 'song', 'location'];

    // Filter to only show the types we want and that exist in the deck
    const orderedTypes = cardTypeOrder.filter(type => groupedCards[type] && groupedCards[type].length > 0);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <div style={styles.cardStyle as React.CSSProperties}>
                {cardCountAlert && (
                    <div className="mb-2 flex w-full justify-center">
                        {cardCountAlert}
                    </div>
                )}
                <DeckScrollableBox
                    groups={orderedTypes}
                    styles={{
                        mainContainerStyle: styles.mainContainerStyle,
                    }}
                    groupCount={(group: string) => groupedCards[group].reduce((sum, card) => sum + card.count, 0)}
                    renderContent={(type: string) => (
                        <>
                            {groupedCards[type].map((card) => {
                                const preferredVariantCardId = _getPreferredVariantCardId(card.id, userVariantPreferences);
                                const isNewCard = isEditMode && newCardIdSet.has(card.id);

                                const cardContent = variantMap.length > 0 ? (
                                    <PreviewCardWithVariant
                                        type={card.type}
                                        key={card.id}
                                        count={card.count}
                                        url={s3URLByServerCardData({ ...card, variant_card_id: preferredVariantCardId })}
                                        inkColors={card.ink_colors}
                                        cardId={card.id}
                                        variantMap={variantMap}
                                        selectedVariantId={preferredVariantCardId}
                                        onVariantChange={onVariantChange}
                                        onRemoveCard={isEditMode ? onRemoveCard : undefined}
                                        onIncrementCard={isEditMode ? onIncrementCard : undefined}
                                        onDecrementCard={isEditMode ? onDecrementCard : undefined}
                                        isNew={isNewCard}
                                        notImplemented={isCardNotImplemented(card.id)}
                                        role={role}
                                    />
                                ) : (
                                    <PreviewCard
                                        type={card.type}
                                        key={card.id}
                                        count={card.count}
                                        url={s3URLByServerCardData({ ...card, variant_card_id: preferredVariantCardId })}
                                        isNew={isNewCard}
                                        notImplemented={isCardNotImplemented(card.id)}
                                    />
                                );

                                return (
                                    <div key={card.id} className="flex flex-col items-center gap-1">
                                        {cardContent}
                                        {/* {isEditMode && variantMap.length === 0 && (
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="flex items-center gap-1">
                                                    {onDecrementCard && (
                                                        <button
                                                            type="button"
                                                            className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs text-white hover:bg-slate-700"
                                                            onClick={() => onDecrementCard(card.id)}
                                                        >
                                                            -
                                                        </button>
                                                    )}
                                                    {onIncrementCard && (
                                                        <button
                                                            type="button"
                                                            className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs text-white hover:bg-slate-700"
                                                            onClick={() => onIncrementCard(card.id)}
                                                        >
                                                            +
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )} */}
                                    </div>
                                );
                            })}
                        </>
                    )}
                />
            </div>
        </div>
    );
};

/**
 * Get the preferred variant card ID for a specific card
 * @param cardId The card ID to look up
 * @param preferences User's variant preferences
 * @returns The preferred variant card ID, or undefined if not set
 */
const _getPreferredVariantCardId = (
    cardId: string,
    preferences: IVariantPreferencesResponse | null
): string | undefined => {
    if (!preferences) return undefined;
    const preference = preferences.list.find((p) => p.cardId === cardId);
    return preference?.variantCardId;
};


export default DeckComponent;
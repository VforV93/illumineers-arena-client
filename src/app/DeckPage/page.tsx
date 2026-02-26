'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { Loader2 } from 'lucide-react';
import { IDeckData } from '@/app/_hooks/data/cards';
import AddDeckDialog from '@/app/_components/_sharedcomponents/DeckPage/AddDeckDialog';
import ConfirmationDialog from '@/app/_components/_sharedcomponents/DeckPage/ConfirmationDialog';
import { DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import DeckScrollableBox from '../_components/DeckPage/DeckComponent/DeckScrollableBox';
import { useDecksQuery } from '@/app/_hooks/queries';
import { BlackTooltip } from '../_components/_sharedcomponents/Cards/BlackTooltip';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardContent } from '@/app/_components/ui/card';

const inkColorMap = {
    sapphire: '#0389c3',
    steel: '#9fa9b3',
    amber: '#f4b300',
    amethyst: '#80387b',
    emerald: '#298a34',
    ruby: '#d2092f',
}

const CUSTOM_DECK_GROUP = 'Custom deck';
const STRUCTURED_DECK_GROUP = 'built-in deck';

type DeckGroup = typeof CUSTOM_DECK_GROUP | typeof STRUCTURED_DECK_GROUP;

// Simple component with CSS-based scrolling (no animations, just transform)
const ScrollableTitle: React.FC<{ children: string }> = ({ children }) => {
    const textRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseEnter = () => {
        if (textRef.current && containerRef.current) {
            // First, set width to max-content to get the actual text width
            textRef.current.style.width = 'max-content';
            const textWidth = textRef.current.offsetWidth + 10;
            const containerWidth = containerRef.current.offsetWidth;

            // Only scroll if text is wider than container
            if (textWidth > containerWidth) {
                // Calculate exact pixel value: move left by (textWidth - containerWidth)
                const scrollAmount = containerWidth - textWidth;
                const scrollDistance = Math.abs(scrollAmount); // Distance to travel

                // Constant speed: 30 pixels per second
                const speedPixelsPerSecond = 30;
                const duration = scrollDistance / speedPixelsPerSecond;

                textRef.current.style.transition = `transform ${duration}s linear`;
                textRef.current.style.transform = `translateX(${scrollAmount}px)`;
                textRef.current.style.textOverflow = 'clip';
            } else {
                // Reset width if text doesn't overflow
                textRef.current.style.width = '';
            }
        }
    };

    const handleMouseLeave = () => {
        if (textRef.current) {
            textRef.current.style.transition = 'none';
            textRef.current.style.transform = 'translateX(0)';
            textRef.current.style.width = '';
            textRef.current.style.textOverflow = 'ellipsis';
        }
    };

    return (
        <div
            ref={containerRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="flex-1 mr-1 ml-1 relative max-w-[400px] overflow-hidden"
        >
            <h3
                ref={textRef}
                className="font-bold text-foreground text-[1.5rem] overflow-hidden text-ellipsis whitespace-nowrap block translate-x-0"
            >
                {children}
            </h3>
        </div>
    );
};

const DeckPage: React.FC = () => {
    const [sortBy, setSortBy] = useState<string>('Favourites');
    // const [userDecks, setUserDecks] = useState<DisplayDeck[]>([]);
    // const [structuredDecks, setStructuredDecks] = useState<DisplayDeck[]>([]);
    const [addDeckDialogOpen, setAddDeckDialogOpen] = useState<boolean>(false);
    const [selectedDecks, setSelectedDecks] = useState<string[]>([]); // Track selected decks
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
    const [ConfirmationDialogMessage, setConfirmationDialogMessage] = useState<string>('');
    const router = useRouter();
    // const { user } = useUser();

    // Use TanStack Query to fetch decks and deck mutations
    const {
        userDecks,
        structuredDecks,
        isLoading,
        deleteDecks,
        toggleFavorite,
        error: decksError,
    } = useDecksQuery({ format: 'display', sortBy });

    // Handle fetch errors
    useEffect(() => {
        if (decksError) {
            alert('Server error when fetching decks');
        }
    }, [decksError]);


    // Handle successful deck addition
    const handleAddDeckSuccess = (_deckData: IDeckData) => {
        // Deck is already saved by AddDeckDialog; decks will be refreshed via query mechanisms
    };

    // Handler to navigate to the deck subpage using the deck's id
    const handleViewDeck = (deckId: string) => {
        router.push(`/DeckPage/${deckId}`);
    };

    const handleRedirect = (deckLink: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (deckLink) {
            window.open(deckLink, '_blank');
        }
    }

    // Handle deck selection
    const toggleDeckSelection = (deckId: string) => {
        setSelectedDecks(prevSelected => {
            // Check if the deck is already selected
            if (prevSelected.includes(deckId)) {
                // Remove from selection
                return prevSelected.filter(id => id !== deckId);
            } else {
                // Add to selection
                return [...prevSelected, deckId];
            }
        });
    };

    // Toggle favorite status for a deck
    // const handleToggleFavoriteClick = async (deckId: string, e: React.MouseEvent) => {
    //     e.stopPropagation();
    //     // we call the response
    //     const deckFav = !userDecks.find((deck) => deck.deckID === deckId)?.favourite;
    //     try {
    //         await toggleFavorite(deckId, deckFav);
    //     } catch (error) {
    //         alert('There was an error when toggling favorite.');
    //         console.log(error)
    //     }
    // };

    // Open delete confirmation dialog
    const openDeleteDialog = () => {
        if (selectedDecks.length > 0) {
            setConfirmationDialogMessage(`Are you sure you want to delete ${selectedDecks.length} deck${selectedDecks.length > 1 ? 's' : ''}? This action cannot be undone.`)
            setDeleteDialogOpen(true);
        }
    };

    // Delete selected decks
    const handleDeleteSelectedDecks = async () => {
        try {
            await deleteDecks(selectedDecks);
            // Reset selection
            setSelectedDecks([]);
        } catch (error) {
            console.log(error);
            setConfirmationDialogMessage('There was an error when deleting decks. Please try again later. ' + error);
        }
        // Close dialog
        setDeleteDialogOpen(false);
    };


    return (
        <>
            <PageContainer>
                <Card className="w-full">
                    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 space-y-0">
                        <AppButton onClick={() => setAddDeckDialogOpen(true)}>Add New Deck</AppButton>
                        <AppButton
                            variant="danger"
                            onClick={openDeleteDialog}
                            disabled={selectedDecks.length === 0}
                        >
                            Delete deck(s)
                        </AppButton>
                    </CardHeader>
                    <div className="px-6 border-t border-border shrink-0" />
                    <CardContent className="p-6 pt-4">
                        <DeckScrollableBox
                        groups={[STRUCTURED_DECK_GROUP, CUSTOM_DECK_GROUP]}
                        mainContainerClassName="overflow-y-auto"
                        groupCount={(group: string) => ({ [STRUCTURED_DECK_GROUP]: structuredDecks, [CUSTOM_DECK_GROUP]: userDecks })[group]?.length ?? 0}
                        renderContent={(type: string) => {
                            const decks = ({ [STRUCTURED_DECK_GROUP]: structuredDecks, [CUSTOM_DECK_GROUP]: userDecks })[type] || [];
                            return (
                                <>
                                    <div key={type} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto">
                                {isLoading ? (
                                    <div className="flex justify-center items-center w-full min-h-[110px]">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                    </div>
                                ) : decks.length > 0 ? (
                                    decks.map((deck: DisplayDeck) => {
                                        const isSelected = selectedDecks.includes(deck.deckID);
                                        const gradientColors = deck.ink_colors.length > 0
                                            ? deck.ink_colors.sort().map(color => {
                                                const hexColor = inkColorMap[color as keyof typeof inkColorMap];
                                                return hexColor ? hexColor : inkColorMap.steel;
                                            })
                                            : [];
                                        const backgroundGradient = gradientColors.length === 1
                                            ? gradientColors[0]
                                            : gradientColors.length > 1
                                                ? `linear-gradient(90deg, ${gradientColors.map((color, index) => {
                                                    const percentage = (index / (gradientColors.length - 1)) * 100;
                                                    return `${color} ${percentage}%`;
                                                }).join(', ')})`
                                                : '#203442';
                                        
                                        return (
                                            <div
                                                key={deck.deckID}
                                                className="w-full h-full rounded-lg p-1 flex flex-col border relative transition-all cursor-pointer"
                                                style={{
                                                    background: backgroundGradient,
                                                    borderColor: isSelected ? 'rgba(255,255,255,0.7)' : '#374151',
                                                    cursor: type === CUSTOM_DECK_GROUP ? 'pointer' : 'default',
                                                }}
                                                onClick={() => type === CUSTOM_DECK_GROUP ? toggleDeckSelection(deck.deckID) : undefined}
                                            >
                                                <div
                                                    className="border rounded-md p-3 h-full flex flex-col"
                                                    style={{
                                                        borderColor: isSelected ? 'rgba(255,255,255,0.7)' : '#374151',
                                                        borderBottom: 'none',
                                                        backgroundColor: isSelected ? 'rgba(1, 8, 46, 0.5)' : 'rgba(0,0,0,0.2)',
                                                    }}
                                                >
                                                    {/* Header with deck name and stats */}
                                                    <div className="flex justify-between items-start mb-1">
                                                        <ScrollableTitle>
                                                            {deck.metadata.name}
                                                        </ScrollableTitle>
                                                        <div className="flex items-center gap-1">
                                                            {/* Card count icon */}
                                                            {deck.unimplementedCards && deck.unimplementedCards.length > 0 && (
                                                                <div className="flex items-center text-foreground text-sm">
                                                                    <BlackTooltip
                                                                        title="Some cards in this deck are not yet implemented and may not function properly in games."
                                                                        placement="top"
                                                                    >
                                                                        <div className="w-6 h-6 flex-shrink-0 bg-contain bg-no-repeat bg-center cursor-default" style={{ backgroundImage: 'url(/not-implemented.svg)' }} />
                                                                    </BlackTooltip>
                                                                </div>
                                                            )}
                                                            <div className="flex items-center text-foreground text-sm">
                                                                <div
                                                                    className="w-6 h-6 bg-contain bg-no-repeat bg-center mr-1"
                                                                    style={{ backgroundImage: 'url(/cards.svg)' }}
                                                                />
                                                                <span className="mr-1">
                                                                    {deck.deckJSON.reduce((sum: number, card: { count: number }) => sum + (card.count || 0), 0)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Ink colors section */}
                                                    <div className="flex justify-between items-end flex-1">
                                                        <div className="flex items-center gap-0.5">
                                                            {deck.ink_colors.map((color, index) => (
                                                                <div
                                                                    key={color}
                                                                    className="w-[45px] h-[45px] bg-contain bg-no-repeat bg-center"
                                                                    style={{
                                                                        backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                                                        marginLeft: index > 0 ? '-8px' : 0,
                                                                        zIndex: deck.ink_colors.length - index,
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>

                                                        {/* Price/Value section */}
                                                        <div className="flex flex-col items-end">
                                                            <div className="flex mb-[7%] gap-2 w-fit items-center" onClick={(e) => e.stopPropagation()}>
                                                                <AppButton onClick={() => handleViewDeck(deck.deckID)}>View Deck</AppButton>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Selection checkmark */}
                                                {isSelected && (
                                                    <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#0071ff] flex justify-center items-center z-10 border border-white">
                                                        <span className="text-white font-bold text-base">✓</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <h3 className="text-foreground w-full text-center mt-8 text-2xl">
                                        No {type} found. Add a deck to get started!
                                    </h3>
                                )}
                            </div>
                        </>
                    );
                }}
                />
                    </CardContent>
                </Card>
            </PageContainer>

            {/* Dialogs */}
            <AddDeckDialog
                open={addDeckDialogOpen}
                onClose={() => setAddDeckDialogOpen(false)}
                onSuccess={handleAddDeckSuccess}
            />

            <ConfirmationDialog
                open={deleteDialogOpen}
                title="Delete Decks"
                message={ConfirmationDialogMessage}
                onCancel={() => setDeleteDialogOpen(false)}
                onConfirm={handleDeleteSelectedDecks}
                confirmButtonText="Delete"
                cancelButtonText="Cancel"
            />
        </>
    );
};

export default DeckPage;
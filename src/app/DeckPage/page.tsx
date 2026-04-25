'use client';
import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { Loader2, Trash2, Plus, Star } from 'lucide-react';
import { IDeckData } from '@/app/_hooks/data/cards';
import AddDeckDialog from '@/app/_components/_sharedcomponents/DeckPage/AddDeckDialog';
import ConfirmationDialog from '@/app/_components/_sharedcomponents/DeckPage/ConfirmationDialog';
import { DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useDecksQuery } from '@/app/_hooks/queries';
import { DECK_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { useUser } from '@/app/_contexts/User.context';
import { BlackTooltip } from '../_components/_sharedcomponents/Cards/BlackTooltip';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardContent } from '@/app/_components/ui/card';
import { AppTabs } from '@/app/_components/ui/AppTabs/AppTabs';
import { FormatBadge } from '@/app/_components/ui/badge';
import { LorcanaGameFormat, SetCodeMap } from '../_constants/constants';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import { toast } from 'sonner';

const SET_CODE_ORDER = Object.keys(SetCodeMap);
const OTHER_SET = 'Other';

/** Groups built-in decks by deck.setCode (SetCodeMap key). Order follows SetCodeMap; decks with missing/unknown setCode go to "Other". */
function groupBuiltInDecksBySetCode(decks: DisplayDeck[]): { setCode: string; setLabel: string; decks: DisplayDeck[] }[] {
    const bySet: Record<string, DisplayDeck[]> = {};
    for (const deck of decks) {
        const code = deck.setCode && SetCodeMap[deck.setCode] ? deck.setCode : OTHER_SET;
        if (!bySet[code]) bySet[code] = [];
        bySet[code].push(deck);
    }
    const result: { setCode: string; setLabel: string; decks: DisplayDeck[] }[] = [];
    for (const code of SET_CODE_ORDER) {
        if (bySet[code]?.length) {
            result.push({
                setCode: code,
                setLabel: SetCodeMap[code].name,
                decks: bySet[code],
            });
        }
    }
    if (bySet[OTHER_SET]?.length) {
        result.push({ setCode: OTHER_SET, setLabel: OTHER_SET, decks: bySet[OTHER_SET] });
    }
    return result;
}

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
            className="flex-1 mr-1 ml-1 relative max-w-[280px] overflow-hidden"
        >
            <h3
                ref={textRef}
                className="font-bold text-foreground text-base overflow-hidden text-ellipsis whitespace-nowrap block translate-x-0"
            >
                {children}
            </h3>
        </div>
    );
};

const DeckPage: React.FC = () => {
    const [sortBy, setSortBy] = useState<string>('Favourites');
    const [activeTab, setActiveTab] = useState<DeckGroup>(CUSTOM_DECK_GROUP);
    const [addDeckDialogOpen, setAddDeckDialogOpen] = useState<boolean>(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
    const [deckToDelete, setDeckToDelete] = useState<string | null>(null);
    const [confirmationDialogMessage, setConfirmationDialogMessage] = useState<string>('');
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user } = useUser();

    // Use TanStack Query to fetch decks and deck mutations
    const {
        userDecks,
        structuredDecks,
        isLoading,
        deleteDecks,
        toggleFavorite,
        error: decksError,
    } = useDecksQuery({ format: 'display', sortBy });

    const onCloseDecksFetchError = () => {
        queryClient.removeQueries({ queryKey: DECK_QUERY_KEYS.LISTS(user?.role) });
        router.push('/');
    };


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

    // Toggle favorite status for a deck
    const handleToggleFavoriteClick = async (deckId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const deckFav = !userDecks.find((deck) => deck.deckID === deckId)?.favourite;
        try {
            await toggleFavorite(deckId, deckFav);
        } catch (error) {
            toast.error('There was an error when toggling favorite.');
        }
    };

    // Open delete confirmation dialog for a single deck
    const openDeleteDialog = (deckId: string) => {
        setDeckToDelete(deckId);
        setConfirmationDialogMessage('Are you sure you want to delete this deck? This action cannot be undone.');
        setDeleteDialogOpen(true);
    };

    // Delete the deck (single)
    const handleDeleteDeck = async () => {
        if (!deckToDelete) return;
        try {
            await deleteDecks([deckToDelete]);
            setDeckToDelete(null);
        } catch (error) {
            console.log(error);
            setConfirmationDialogMessage('There was an error when deleting the deck. Please try again later. ' + error);
        }
        setDeleteDialogOpen(false);
    };

    const renderDeckGrid = (type: DeckGroup, decks: DisplayDeck[] = []) => (
        <>
            {isLoading ? (
                <div className="flex justify-center items-center w-full min-h-[110px]">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : decks.length > 0 ? (

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 overflow-y-auto">
                    {decks.map((deck: DisplayDeck) => {
                    const formats = (deck.gameFormats && deck.gameFormats.length > 0) ? deck.gameFormats : [LorcanaGameFormat.Invalid];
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
                            className="w-full h-[110px] sm:h-[120px] md:h-[130px] rounded-lg p-1 flex flex-col border relative transition-all"
                            style={{
                                background: backgroundGradient,
                                borderColor: '#374151',
                            }}
                        >
                            <div
                                className="border rounded-md p-2 h-full flex flex-col justify-between border-[#374151] border-b-0"
                                style={{
                                    backgroundColor: 'rgba(0,0,0,0.2)',
                                }}
                            >
                                {/* Header with deck name, format badges, and stats */}
                                <div className="flex items-start justify-between mb-1 gap-2">
                                    <ScrollableTitle>
                                        {deck.metadata.name}
                                    </ScrollableTitle>

                                    <div className="flex items-center gap-1">
                                        {/* Favourite toggle — custom decks only */}
                                        {type === CUSTOM_DECK_GROUP && (
                                            <AppButton
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 p-0 text-yellow-400 hover:text-yellow-300"
                                                onClick={(e) => handleToggleFavoriteClick(deck.deckID, e)}
                                                title={deck.favourite ? 'Remove from favourites' : 'Add to favourites'}
                                            >
                                                <Star className={`h-4 w-4 ${deck.favourite ? 'fill-yellow-400' : ''}`} />
                                            </AppButton>
                                        )}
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
                                {/* Format badges */}
                                <div className="flex items-start gap-1">
                                    {formats.length > 0 && (
                                        <div className="flex-1 flex gap-1">
                                            {formats.map((format) => (
                                                <FormatBadge
                                                    key={format}
                                                    format={format}
                                                    className="text-[10px]"
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {/* Ink colors section */}
                                <div className="flex justify-between items-end h-[36px] shrink-0">
                                    <div className="flex items-end gap-0.5 shrink-0">
                                        {deck.ink_colors.map((color, index) => (
                                            <div
                                                key={color}
                                                className="w-[32px] h-[32px] bg-contain bg-no-repeat bg-center shrink-0"
                                                style={{
                                                    backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                                    marginLeft: index > 0 ? -6 : 0,
                                                    zIndex: deck.ink_colors.length - index,
                                                }}
                                            />
                                        ))}
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex gap-2 items-center shrink-0">
                                        <AppButton
                                            size="sm"
                                            onClick={() => handleViewDeck(deck.deckID)}
                                        >
                                            View Deck
                                        </AppButton>
                                        {type === CUSTOM_DECK_GROUP && (
                                            <AppButton
                                                variant="danger"
                                                size="icon"
                                                className="bg-red-950 hover:bg-red-900 text-red-400 hover:text-red-300"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openDeleteDialog(deck.deckID);
                                                }}
                                                title="Delete deck"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </AppButton>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                    })}
                </div>
            ) : (
                <div className="w-full flex items-center justify-center">
                    <h3 className="text-foreground text-center text-2xl">
                        No {type} found. Add a deck to get started!
                    </h3>
                </div>
            )}
            </>
        );

    return (
        <>
            <PageContainer>
                <Card className="w-full">
                    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 space-y-0 pb-2">
                        <div className="space-y-0.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                {activeTab === CUSTOM_DECK_GROUP ? 'Custom decks' : 'Built-in decks'}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {activeTab === CUSTOM_DECK_GROUP
                                    ? 'Create and manage your decks'
                                    : 'Ready-to-play decks'}
                            </p>
                        </div>
                        {activeTab === CUSTOM_DECK_GROUP && (
                            <AppButton onClick={() => setAddDeckDialogOpen(true)} title="Add new deck">
                                <Plus className="h-4 w-4" />{` `}New Deck
                            </AppButton>
                        )}
                    </CardHeader>
                    <CardContent className="p-6 pt-4">
                        <AppTabs
                            value={activeTab}
                            onValueChange={(v) => setActiveTab(v as DeckGroup)}
                            tabs={[
                                {
                                    value: CUSTOM_DECK_GROUP,
                                    label: <>Custom decks ({userDecks?.length ?? 0})</>,
                                    content: renderDeckGrid(CUSTOM_DECK_GROUP, userDecks || []),
                                },
                                {
                                    value: STRUCTURED_DECK_GROUP,
                                    label: <>Built-in decks ({structuredDecks?.length ?? 0})</>,
                                    content: (() => {
                                        const groups = groupBuiltInDecksBySetCode(structuredDecks || []);
                                        if (groups.length === 0) {
                                            return renderDeckGrid(STRUCTURED_DECK_GROUP, []);
                                        }
                                        return (
                                            <div className="space-y-8">
                                                {groups.map(({ setCode, setLabel, decks }) => (
                                                    <div key={setCode}>
                                                        <h3 className="text-lg font-semibold text-foreground mb-3">
                                                            {setLabel}
                                                        </h3>
                                                        {renderDeckGrid(STRUCTURED_DECK_GROUP, decks)}
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })(),
                                }
                            ]}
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
                title="Delete Deck"
                message={confirmationDialogMessage}
                onCancel={() => {
                    setDeleteDialogOpen(false);
                    setDeckToDelete(null);
                }}
                onConfirm={handleDeleteDeck}
                confirmButtonText="Delete"
                cancelButtonText="Cancel"
            />
            <ErrorModal
                open={Boolean(decksError)}
                onClose={onCloseDecksFetchError}
                title={'Couldn\'t load decks'}
                errors={decksError || 'A server error occurred when fetching decks.'}
            />
        </>
    );
};

export default DeckPage;
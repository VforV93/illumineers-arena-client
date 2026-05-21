import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Star } from 'lucide-react';
import { StoredDeck } from '../Cards/CardTypes';
import { LorcanaGameFormat, SetCodeMap } from '@/app/_constants/constants';
import { FormatBadge } from '@/app/_components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const SET_CODE_ORDER = Object.keys(SetCodeMap);
const OTHER_SET = 'Other';

/** Same slop idea as Radix Select content: small movement = tap, larger = scroll. */
const DECK_MENU_TAP_SLOP_PX = 10;

/** Groups built-in decks by deck.setCode (SetCodeMap key). Decks with missing/unknown setCode go to "Other". */
function groupBuiltInDecksBySetCode(decks: StoredDeck[]): { setCode: string; setLabel: string; decks: StoredDeck[] }[] {
    const bySet: Record<string, StoredDeck[]> = {};
    for (const deck of decks) {
        const code = deck.setCode && SetCodeMap[deck.setCode] ? deck.setCode : OTHER_SET;
        if (!bySet[code]) bySet[code] = [];
        bySet[code].push(deck);
    }
    const ordered: { setCode: string; setLabel: string; decks: StoredDeck[] }[] = [];
    for (const code of SET_CODE_ORDER) {
        if (bySet[code]?.length) {
            ordered.push({
                setCode: code,
                setLabel: SetCodeMap[code]?.name ?? code,
                decks: bySet[code],
            });
        }
    }
    if (bySet[OTHER_SET]?.length) {
        ordered.push({ setCode: OTHER_SET, setLabel: OTHER_SET, decks: bySet[OTHER_SET] });
    }
    return ordered;
}

export interface IFavoriteDeckSelectorProps {
    savedDecks: StoredDeck[];
    favouriteDeck: string;
    setFavouriteDeck: (deckId: string) => void;
    className?: string;
    label?: string;
    placeholder?: string;
    /** Muted helper under the label (e.g. bot-side hint). */
    description?: string;
    /** Stronger trigger styling for opponent / bot deck choice. */
    variant?: 'default' | 'bot';
}

function DeckOptionContent({ deck }: { deck: StoredDeck }) {
    const formats: LorcanaGameFormat[] =
        deck.gameFormats && deck.gameFormats.length > 0 ? deck.gameFormats : [LorcanaGameFormat.Invalid];

    return (
        <span className="flex w-full items-center justify-between gap-2">
            <span className="flex items-center gap-2 min-w-0">
                {deck.ink_colors?.length ? (
                    <span className="flex shrink-1 items-center gap-0.5">
                        {deck.ink_colors.map((color, index) => (
                            <span
                                key={`${deck.deckID}-${color}-${index}`}
                                className={cn(
                                    'h-6 w-6 shrink-0 rounded-sm bg-cover bg-center bg-no-repeat',
                                    index > 0 && '-ml-2'
                                )}
                                style={{
                                    backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                    zIndex: deck.ink_colors.length - index,
                                }}
                                title={color.charAt(0).toUpperCase() + color.slice(1)}
                            />
                        ))}
                    </span>
                ) : null}
                {deck.favourite && <Star className="h-3 w-3 shrink-0 fill-yellow-400 text-yellow-400" />}
                <span className="truncate">{deck.name}</span>
            </span>
            <span className="flex shrink-0 items-center justify-end gap-1">
                {formats.map((format) => (
                    <FormatBadge key={format} format={format} className="text-[10px]" />
                ))}
            </span>
        </span>
    );
}

/** Overlapping ink icons — same visuals as dropdown rows; for summaries outside the menu. */
export function DeckInkOverlap({ colors, idPrefix }: { colors: string[]; idPrefix: string }) {
    if (!colors.length) return null;
    return (
        <span className="flex shrink-0 items-center gap-0.5">
            {colors.map((color, index) => (
                <span
                    key={`${idPrefix}-${color}-${index}`}
                    className={cn(
                        'h-5 w-5 shrink-0 rounded-sm bg-cover bg-center bg-no-repeat',
                        index > 0 && '-ml-1.5'
                    )}
                    style={{
                        backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                        zIndex: colors.length - index,
                    }}
                    title={color.charAt(0).toUpperCase() + color.slice(1)}
                />
            ))}
        </span>
    );
}

const FavoriteDeckSelector: React.FC<IFavoriteDeckSelectorProps> = ({
    savedDecks,
    favouriteDeck,
    setFavouriteDeck,
    className,
    label,
    placeholder = 'Favorite Decks',
    description,
    variant = 'default',
}) => {
    const selectedDeck = savedDecks.find((d) => d.deckID === favouriteDeck);

    const [deckMenuOpen, setDeckMenuOpen] = useState(false);
    const deckMenuPointerStartRef = useRef<{ x: number; y: number } | null>(null);
    const suppressDeckMenuClickRef = useRef(false);

    const [customDecksToShow, setCustomDecksToShow] = useState(4);
    const [builtInOpen, setBuiltInOpen] = useState(false);
    const [expandedBuiltInSetCode, setExpandedBuiltInSetCode] = useState<string | null>(null);

    const resetDeckMenuExpansion = () => {
        setCustomDecksToShow(4);
        setBuiltInOpen(false);
        setExpandedBuiltInSetCode(null);
    };

    const { customDecks, builtInBySet } = useMemo(() => {
        const builtIn = savedDecks.filter(
            (deck) => deck.isBuiltInDeck && deck.gameFormats && deck.gameFormats.length !== 0
        );
        const custom = savedDecks
            .filter((deck) => !deck.isBuiltInDeck && deck.gameFormats && deck.gameFormats.length !== 0)
            .sort((a, b) => (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0));
        const bySet = groupBuiltInDecksBySetCode(builtIn);
        return { customDecks: custom, builtInBySet: bySet };
    }, [savedDecks]);

    const visibleCustomDecks = customDecks.slice(0, customDecksToShow);
    const remainingCustomCount = customDecks.length - customDecksToShow;

    const hasBuiltIn = builtInBySet.length > 0;
    const hasCustom = customDecks.length > 0;

    return (
        <div className={cn('w-full space-y-2', className)}>
            {label ? (
                <div className="space-y-0.5">
                    <label className="text-sm font-medium text-foreground">{label}</label>
                    {description ? (
                        <p className="text-xs leading-snug text-muted-foreground">{description}</p>
                    ) : null}
                </div>
            ) : null}
            <DropdownMenu
                open={deckMenuOpen}
                onOpenChange={(open) => {
                    setDeckMenuOpen(open);
                    if (!open) resetDeckMenuExpansion();
                }}
            >
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        disabled={savedDecks.length === 0}
                        aria-label={label ?? 'Choose favorite deck'}
                        className={cn(
                            'flex min-h-11 w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 [&>span]:flex [&>span]:w-full [&>span]:items-center [&>span]:line-clamp-1',
                            variant === 'bot'
                                ? 'border-primary/45 focus-visible:ring-primary/35'
                                : 'border-white/50'
                        )}
                        onPointerDown={(event) => {
                            const target = event.currentTarget;
                            if (target.hasPointerCapture(event.pointerId)) {
                                target.releasePointerCapture(event.pointerId);
                            }
                            if (event.pointerType === 'mouse') {
                                deckMenuPointerStartRef.current = null;
                                return;
                            }
                            if (event.button === 0 && event.ctrlKey === false) {
                                deckMenuPointerStartRef.current = {
                                    x: event.pageX,
                                    y: event.pageY,
                                };
                                event.preventDefault();
                            }
                        }}
                        onPointerCancel={() => {
                            deckMenuPointerStartRef.current = null;
                        }}
                        onPointerUp={(event) => {
                            if (event.pointerType === 'mouse') return;
                            const start = deckMenuPointerStartRef.current;
                            deckMenuPointerStartRef.current = null;
                            if (
                                savedDecks.length === 0 ||
                                event.button !== 0 ||
                                event.ctrlKey ||
                                start === null
                            ) {
                                return;
                            }
                            const dx = Math.abs(event.pageX - start.x);
                            const dy = Math.abs(event.pageY - start.y);
                            if (dx <= DECK_MENU_TAP_SLOP_PX && dy <= DECK_MENU_TAP_SLOP_PX) {
                                suppressDeckMenuClickRef.current = true;
                                setDeckMenuOpen((prev) => !prev);
                            }
                        }}
                        onClick={(event) => {
                            if (!suppressDeckMenuClickRef.current) return;
                            suppressDeckMenuClickRef.current = false;
                            event.preventDefault();
                        }}
                    >
                        <span className="flex min-w-0 flex-1 items-center">
                            {selectedDeck ? (
                                <DeckOptionContent deck={selectedDeck} />
                            ) : (
                                <span className="text-muted-foreground">{placeholder}</span>
                            )}
                        </span>
                        <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="start"
                    className="max-h-[70vh] min-w-[18rem] overflow-y-auto"
                >
                    {savedDecks.length === 0 ? (
                        <DropdownMenuItem disabled>No saved decks found</DropdownMenuItem>
                    ) : (
                        <>
                            {hasBuiltIn && (
                                <>
                                    <DropdownMenuItem
                                        className="cursor-pointer flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                                        onSelect={(e) => {
                                            e.preventDefault();
                                            setBuiltInOpen((prev) => {
                                                const next = !prev;
                                                if (!next) setExpandedBuiltInSetCode(null);
                                                return next;
                                            });
                                        }}
                                    >
                                        <span className="flex items-center gap-1">
                                            <ChevronRight
                                                className={cn(
                                                    'h-3 w-3 transition-transform',
                                                    builtInOpen && 'rotate-90'
                                                )}
                                            />
                                            <span>Built-in decks</span>
                                        </span>
                                    </DropdownMenuItem>
                                    {builtInOpen &&
                                        builtInBySet.map(({ setCode, setLabel, decks }) => {
                                            const isOpen = expandedBuiltInSetCode === setCode;
                                            return (
                                                <DropdownMenuGroup key={setCode}>
                                                    <DropdownMenuItem
                                                        className="cursor-pointer flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                                                        onSelect={(e) => {
                                                            e.preventDefault();
                                                            setExpandedBuiltInSetCode((prev) =>
                                                                prev === setCode ? null : setCode
                                                            );
                                                        }}
                                                    >
                                                        <span>
                                                            {setLabel} ({decks.length})
                                                        </span>
                                                        <ChevronDown
                                                            className={cn(
                                                                'h-3 w-3 transition-transform',
                                                                isOpen && 'rotate-180'
                                                            )}
                                                        />
                                                    </DropdownMenuItem>
                                                    {isOpen &&
                                                        decks.map((deck) => (
                                                            <DropdownMenuItem
                                                                key={deck.deckID}
                                                                className="cursor-pointer pl-4"
                                                                onSelect={() =>
                                                                    setFavouriteDeck(deck.deckID)
                                                                }
                                                            >
                                                                <DeckOptionContent deck={deck} />
                                                            </DropdownMenuItem>
                                                        ))}
                                                </DropdownMenuGroup>
                                            );
                                        })}
                                </>
                            )}
                            {hasBuiltIn && hasCustom && <DropdownMenuSeparator />}
                            {hasCustom ? (
                                <>
                                    {visibleCustomDecks.map((deck) => (
                                        <DropdownMenuItem
                                            key={deck.deckID}
                                            className="cursor-pointer"
                                            onSelect={() => setFavouriteDeck(deck.deckID)}
                                        >
                                            <DeckOptionContent deck={deck} />
                                        </DropdownMenuItem>
                                    ))}
                                    {remainingCustomCount > 0 && (
                                        <DropdownMenuItem
                                            className="cursor-pointer text-muted-foreground"
                                            onSelect={(e) => {
                                                e.preventDefault();
                                                setCustomDecksToShow((prev) => prev + 5);
                                            }}
                                        >
                                            <span className="flex w-full items-center justify-center text-xs font-semibold uppercase tracking-wide">
                                                Show more
                                            </span>
                                        </DropdownMenuItem>
                                    )}
                                </>
                            ) : (
                                <DropdownMenuItem disabled>No custom decks available</DropdownMenuItem>
                            )}
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};

export default FavoriteDeckSelector;

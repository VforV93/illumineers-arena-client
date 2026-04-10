"use client";

import React, { useMemo, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, Clipboard, ExternalLink } from "lucide-react";
import NextLink from "@/app/_components/shared/NextLink/NextLink";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogClose,
} from "@/app/_components/ui/dialog";
import { useDeckQuery } from "@/app/_hooks/queries/deck/useDeckQuery";
import { useCardMapQuery } from "@/app/_hooks/queries/useCardMapQuery";
import { InkColorIcons } from "@/app/_components/DeckPage/DeckStats/InkColorIcons";
import { useCardPreview } from "@/app/_hooks/useCardPreview";
import CardPreviewPopover from "@/app/_components/_sharedcomponents/Cards/CardPreviewPopover";
import { s3URLByCardId } from "@/app/_utils/s3Utils";
import type { IDeckCard, ICardMapEntry } from "@/app/_hooks/data/cards";
import {
    normalizeType,
    groupCardsByType,
    countByType,
    getTotalCount,
} from "./accountUtils";

interface DeckSummaryDialogProps {
    deckId: string | null;
    opponentName: string;
    onClose: () => void;
}

const INK_COLORS: Record<string, string> = {
    amber: "#d4a040",
    amethyst: "#7b3f9e",
    emerald: "#1a8a4a",
    ruby: "#c03030",
    sapphire: "#2060c0",
    steel: "#7a7a7a",
};

/** Returns a CSS background for an ink key. Solid for single ink, linear-gradient for dual. */
function inkKeyBackground(inkKey: string): string {
    const parts = inkKey.split("/");
    if (parts.length === 1) {
        return INK_COLORS[parts[0]] ?? "#555";
    }
    const c1 = INK_COLORS[parts[0]] ?? "#555";
    const c2 = INK_COLORS[parts[1]] ?? "#555";
    return `linear-gradient(to right, ${c1} 50%, ${c2} 50%)`;
}

/** Capitalize an ink key for display: "amethyst/steel" → "Amethyst/Steel" */
function inkKeyLabel(inkKey: string): string {
    return inkKey.split("/").map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join("/");
}

/** Card types rendered in the list, in display order. */
const CARD_TYPE_ORDER = ["Character", "Action", "Song", "Item", "Location"] as const;

function TypeBadge({ label, count }: { label: string; count: number }) {
    return (
        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-muted text-muted-foreground shrink-0">
            {count} {label}s
        </span>
    );
}

interface CardRowProps {
    card: IDeckCard;
    onMouseEnter: (e: React.MouseEvent<HTMLSpanElement>, imageUrl: string, cardType: string) => void;
    onMouseLeave: () => void;
}

function CardRow({ card, onMouseEnter, onMouseLeave }: CardRowProps) {
    const imageUrl = `url(${s3URLByCardId(card.id)})`;
    return (
        <div className="flex items-center gap-1.5 py-0.5 px-1 rounded hover:bg-muted/40 transition-colors">
            <span className="text-xs text-muted-foreground w-5 shrink-0 text-right">
                {card.count}x
            </span>
            {card.ink_colors && card.ink_colors.length > 0 && (
                <InkColorIcons
                    colors={card.ink_colors.join("/")}
                    size="sm"
                    className="flex items-center gap-0.5 shrink-0"
                />
            )}
            <span
                className="text-sm text-foreground truncate cursor-pointer underline decoration-dotted"
                title={card.internal_name}
                onMouseEnter={(e) => onMouseEnter(e, imageUrl, card.type?.toLowerCase() ?? "")}
                onMouseLeave={onMouseLeave}
            >
                {card.internal_name}
            </span>
        </div>
    );
}

interface CardTypeSectionProps {
    type: string;
    cards: IDeckCard[];
    onCardMouseEnter: (e: React.MouseEvent<HTMLSpanElement>, imageUrl: string, cardType: string) => void;
    onCardMouseLeave: () => void;
}

function CardTypeSection({ type, cards, onCardMouseEnter, onCardMouseLeave }: CardTypeSectionProps) {
    const typeTotal = cards.reduce((s, c) => s + c.count, 0);
    return (
        <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 px-1">
                {type}s
                <span className="ml-1.5 font-normal normal-case">
                    ({typeTotal})
                </span>
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                {cards.map((card) => (
                    <CardRow
                        key={card.id}
                        card={card}
                        onMouseEnter={onCardMouseEnter}
                        onMouseLeave={onCardMouseLeave}
                    />
                ))}
            </div>
        </div>
    );
}

export const DeckSummaryDialog: React.FC<DeckSummaryDialogProps> = ({
    deckId,
    opponentName,
    onClose,
}) => {
    const isOpen = deckId !== null;

    const { deck, isLoading, error } = useDeckQuery(deckId ?? undefined);
    const { data: cardMapArray } = useCardMapQuery();

    const [previewCardType, setPreviewCardType] = useState<string>("");

    // Cost curve tooltip state (rendered via portal to escape overflow clipping)
    const [hoveredBucket, setHoveredBucket] = useState<number | null>(null);
    const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const barRefs = useRef<Map<number, HTMLDivElement>>(new Map());

    const handleBarEnter = useCallback((cost: number) => {
        const el = barRefs.current.get(cost);
        if (el) {
            const rect = el.getBoundingClientRect();
            setTooltipPos({
                top: rect.top + window.scrollY,
                left: rect.left + rect.width / 2,
            });
        }
        setHoveredBucket(cost);
    }, []);

    const handleBarLeave = useCallback(() => {
        setHoveredBucket(null);
    }, []);

    const {
        anchorElement,
        open: previewOpen,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
        previewImage,
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: { vertical: "center", horizontal: "left" },
        defaultTransformOrigin: { vertical: "center", horizontal: "right" },
    });

    const handleCardMouseEnter = useCallback(
        (e: React.MouseEvent<HTMLSpanElement>, imageUrl: string, cardType: string) => {
            setPreviewCardType(cardType);
            handlePreviewOpen(e, imageUrl);
        },
        [handlePreviewOpen]
    );

    // Build a Map<id, ICardMapEntry> for fast lookups.
    const cardMap = useMemo<Map<string, ICardMapEntry>>(() => {
        if (!cardMapArray) return new Map();
        return new Map(cardMapArray.map((e) => [e.id, e]));
    }, [cardMapArray]);

    const deckCards = deck?.deck.deckJSON ?? [];
    const inkColors = deck?.deck.ink_colors ?? [];
    const deckName = deck?.deck.name ?? "";
    const totalCards = getTotalCount(deckCards);
    const typeCounts = countByType(deckCards);
    const groupedCards = groupCardsByType(deckCards);

    // Cost curve: buckets 1–5, plus 6+ grouped.
    const costBuckets = useMemo(() => {
        const buckets = new Map<number, { total: number; byInk: Map<string, number> }>();

        for (const card of deckCards) {
            const mapEntry = cardMap.get(card.id);
            const cost = mapEntry?.ink_cost ?? 0;
            const bucket = Math.min(cost, 6);
            const existing = buckets.get(bucket) ?? { total: 0, byInk: new Map() };
            existing.total += card.count;
            // Use card's ink_colors from deck JSON; fall back to card map.
            // Dual-ink cards get a combined key like "amethyst/steel" (sorted).
            const colors =
                card.ink_colors && card.ink_colors.length > 0
                    ? card.ink_colors
                    : (mapEntry?.ink_colors ?? []);
            const inkKey = [...colors].sort().join("/");
            if (inkKey) {
                existing.byInk.set(inkKey, (existing.byInk.get(inkKey) ?? 0) + card.count);
            }
            buckets.set(bucket, existing);
        }

        return Array.from({ length: 6 }, (_, i) => {
            const bucketKey = i + 1;
            const data = buckets.get(bucketKey) ?? { total: 0, byInk: new Map<string, number>() };
            return {
                cost: bucketKey,
                label: bucketKey === 6 ? "6+" : String(bucketKey),
                total: data.total,
                byInk: data.byInk,
            };
        });
    }, [deckCards, cardMap]);

    const maxBucketTotal = Math.max(...costBuckets.map((b) => b.total), 1);

    const copyDecklist = () => {
        if (!deck) return;
        const lines = deck.deck.deckJSON.map((c) => {
            const mapEntry = cardMap.get(c.id);
            const displayName = mapEntry
                ? mapEntry.subtitle
                    ? `${mapEntry.name} - ${mapEntry.subtitle}`
                    : mapEntry.name
                : c.internal_name;
            return `${c.count} ${displayName}`;
        });
        navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
    };

    const inkColorsStr = inkColors.join("/");

    return (
        <>
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="max-w-2xl w-full max-h-[85vh] flex flex-col">
                {/* Header */}
                <DialogHeader className="flex flex-row items-center justify-between gap-2 pr-8 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <DialogTitle className="text-base font-semibold truncate">
                            {deckName
                                ? `${deckName} vs ${opponentName}`
                                : `My Deck vs ${opponentName}`}
                        </DialogTitle>
                        <button
                            type="button"
                            onClick={copyDecklist}
                            title="Copy decklist"
                            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                            aria-label="Copy decklist"
                        >
                            <Clipboard className="w-3.5 h-3.5" />
                        </button>
                        {deck && deckId && (
                            <NextLink href={`/DeckPage/${deckId}`}>
                                <button
                                    type="button"
                                    title="Open deck page"
                                    className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                                    aria-label="Open deck page"
                                    onClick={onClose}
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                            </NextLink>
                        )}
                    </div>
                    <DialogDescription className="sr-only">
                        Deck summary for the selected game
                    </DialogDescription>
                    <DialogClose asChild>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors absolute right-4 top-4"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </DialogClose>
                </DialogHeader>

                {/* Loading state */}
                {isLoading && (
                    <div className="flex-1 flex items-center justify-center py-12">
                        <span className="w-6 h-6 block border-2 border-current border-t-transparent rounded-full animate-spin text-muted-foreground" />
                    </div>
                )}

                {/* Error / not found state */}
                {!isLoading && (error || !deck) && (
                    <div className="flex-1 flex items-center justify-center py-12">
                        <p className="text-sm text-muted-foreground">
                            Deck no longer available.
                        </p>
                    </div>
                )}

                {/* Content */}
                {!isLoading && deck && (
                    <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-4">
                        {/* Summary bar */}
                        <div className="flex flex-col gap-1.5 px-1">
                            <div className="flex items-center gap-2">
                                {inkColorsStr && <InkColorIcons colors={inkColorsStr} size="md" />}
                                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-muted text-muted-foreground">
                                    {totalCards} cards
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {CARD_TYPE_ORDER.map((type) => {
                                    const count = typeCounts.get(type);
                                    if (!count) return null;
                                    return <TypeBadge key={type} label={type} count={count} />;
                                })}
                            </div>
                        </div>

                        {/* Cost curve */}
                        <div className="rounded-md bg-black/30 border border-border px-4 pt-3 pb-2">
                            <p className="text-xs text-muted-foreground mb-2 font-medium">
                                Cost curve
                            </p>
                            <div className="flex items-end gap-1.5" style={{ height: "112px" }}>
                                {costBuckets.map((bucket) => {
                                    const barHeight = Math.max(
                                        bucket.total > 0
                                            ? Math.round((bucket.total / maxBucketTotal) * 80)
                                            : 0,
                                        bucket.total > 0 ? 4 : 0
                                    );
                                    const inkEntries = Array.from(bucket.byInk.entries());
                                    return (
                                        <div
                                            key={bucket.cost}
                                            ref={(el) => { if (el) barRefs.current.set(bucket.cost, el); }}
                                            className="flex flex-col items-center gap-1 flex-1"
                                            onMouseEnter={() => handleBarEnter(bucket.cost)}
                                            onMouseLeave={handleBarLeave}
                                        >
                                            {/* Card count — above the bar */}
                                            <span className="text-[10px] text-muted-foreground leading-none h-3">
                                                {bucket.total > 0 ? bucket.total : ""}
                                            </span>
                                            {/* Bar */}
                                            <div
                                                className="flex flex-col-reverse w-full overflow-hidden rounded-sm"
                                                style={{ height: `${barHeight}px` }}
                                            >
                                                {inkEntries.map(([inkKey, count]) => (
                                                    <div
                                                        key={inkKey}
                                                        style={{
                                                            height:
                                                                bucket.total > 0
                                                                    ? `${(count / bucket.total) * 100}%`
                                                                    : "0%",
                                                            background: inkKeyBackground(inkKey),
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                            {/* Cost label with ink cost icon — below the bar */}
                                            <div className="relative w-5 h-5 shrink-0 flex items-center justify-center">
                                                <img
                                                    src="/lorcana/ability/InkCost.svg"
                                                    className="w-5 h-5 absolute inset-0"
                                                    alt=""
                                                />
                                                <span className="relative text-[9px] font-bold text-foreground leading-none">
                                                    {bucket.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Card list grouped by type */}
                        <div className="flex flex-col gap-4 pb-2">
                            {CARD_TYPE_ORDER.map((type) => {
                                const cards = groupedCards.get(type);
                                if (!cards || cards.length === 0) return null;
                                return (
                                    <CardTypeSection
                                        key={type}
                                        type={type}
                                        cards={cards}
                                        onCardMouseEnter={handleCardMouseEnter}
                                        onCardMouseLeave={handlePreviewClose}
                                    />
                                );
                            })}
                            {/* Catch-all for any types not in the ordered list */}
                            {Array.from(groupedCards.entries())
                                .filter(([type]) => !CARD_TYPE_ORDER.includes(type as typeof CARD_TYPE_ORDER[number]))
                                .map(([type, cards]) => (
                                    <CardTypeSection
                                        key={type}
                                        type={type}
                                        cards={cards}
                                        onCardMouseEnter={handleCardMouseEnter}
                                        onCardMouseLeave={handlePreviewClose}
                                    />
                                ))}
                        </div>
                    </div>
                )}

                <CardPreviewPopover
                    open={previewOpen}
                    anchorElement={anchorElement}
                    onClose={handlePreviewClose}
                    cardType={previewCardType}
                    previewImage={previewImage}
                    anchorOrigin={popoverConfig().anchorOrigin}
                    transformOrigin={popoverConfig().transformOrigin}
                />
            </DialogContent>
        </Dialog>
        {/* Cost curve tooltip — rendered via portal to escape overflow clipping */}
        {hoveredBucket !== null && typeof document !== "undefined" && (() => {
            const bucket = costBuckets.find((b) => b.cost === hoveredBucket);
            if (!bucket || bucket.total === 0) return null;
            const inkEntries = Array.from(bucket.byInk.entries());
            return createPortal(
                <div
                    className="fixed pointer-events-none"
                    style={{
                        top: tooltipPos.top - 8,
                        left: tooltipPos.left,
                        transform: "translate(-50%, -100%)",
                        zIndex: 99999,
                    }}
                >
                    <div className="bg-popover border border-border rounded-md shadow-lg p-3 min-w-[160px]">
                        <div className="flex items-baseline justify-between gap-4 mb-2">
                            <span className="text-sm font-bold text-foreground">
                                Cost {bucket.label}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {bucket.total} cards
                            </span>
                        </div>
                        <div className="border-t border-border mb-2" />
                        {inkEntries.map(([inkKey, count]) => (
                            <div
                                key={inkKey}
                                className="flex items-center justify-between gap-3 py-0.5"
                            >
                                <div className="flex items-center gap-1.5">
                                    <span
                                        className="w-2.5 h-2.5 rounded-full shrink-0"
                                        style={{ background: inkKeyBackground(inkKey) }}
                                    />
                                    <span className="text-xs text-foreground">{inkKeyLabel(inkKey)}</span>
                                </div>
                                <span className="text-xs font-bold text-foreground">{count}</span>
                            </div>
                        ))}
                    </div>
                </div>,
                document.body
            );
        })()}
        </>
    );
};

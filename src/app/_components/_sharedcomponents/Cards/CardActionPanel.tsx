import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { CardActionType, ICardData, IInkColor, Keyword, KeywordName } from './CardTypes';
import StrengthIcon from './StrengthIcon';
import WillpowerIcon from './WillpowerIcon';
import LocationMoveCostIcon from './LocationMoveCostIcon';
import FormattedText from '../FormattedText';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';
import InkCostIcon from './InkCostIcon';
import { MousePointerClick } from 'lucide-react';
import { getAdditionalStrength } from './cardUtils';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import UnderCardsIndicator from './UnderCardsIndicator';


const inkColorMap: Record<IInkColor, { primary: string; secondary: string; tertiary: string }> = {
    amber: { primary: '#f3b413', secondary: '#8e4923', tertiary: '#ffdda2' },
    emerald: { primary: '#689f4a', secondary: '#114115', tertiary: '#bbd8a3' },
    amethyst: { primary: '#927a9b', secondary: '#30203c', tertiary: '#d0c3da' },
    ruby: { primary: '#d22138', secondary: '#5a352d', tertiary: '#e9b6ba' },
    sapphire: { primary: '#05addd', secondary: '#155e6a', tertiary: '#bedfea' },
    steel: { primary: '#9daaad', secondary: '#3a494b', tertiary: '#dce0e6' },
};

const getSubtypeItems = (card: ICardData): string[] => {
    if (card.subtypes && card.subtypes.length > 0) {
        return card.subtypes.map((s) => s.replace(/_/g, ' '));
    }
    return card.printedType ? [card.printedType] : [];
};

/**
 * Build a CSS linear-gradient string (135deg) from an array of ink colors.
 * For a single color a two-stop gradient from primary to tertiary is used;
 * for multiple colors each gets an equal-spaced stop at its primary.
 * Pass `solidSingleColor` to return a flat `colors.primary` instead of the
 * two-stop fallback (used by ClassesRow which wants a solid background).
 */
const buildInkGradient = (
    inkColors: IInkColor[],
    colors: { primary: string; secondary: string; tertiary: string },
    solidSingleColor = false,
): string => {
    if (inkColors.length > 1) {
        const stops = inkColors
            .map((c, i) => {
                const pct = Math.round((i / (inkColors.length - 1)) * 100);
                return `${inkColorMap[c as IInkColor]?.primary ?? '#9daaad'} ${pct}%`;
            })
            .join(', ');
        return `linear-gradient(135deg, ${stops})`;
    }
    if (solidSingleColor) return colors.primary;
    return `linear-gradient(135deg, ${colors.primary}, ${colors.tertiary})`;
};

const actionMeta: Record<string, { label: string; shortcut: string }> = {
    [CardActionType.Play]: { label: 'Play', shortcut: 'P' },
    [CardActionType.Ink]: { label: 'Ink', shortcut: 'I' },
    [CardActionType.Quest]: { label: 'Quest', shortcut: 'Q' },
    [CardActionType.Challenge]: { label: 'Challenge', shortcut: 'C' },
    [CardActionType.MoveToLocation]: { label: 'Move to Location', shortcut: 'L' },
    [CardActionType.PlayWithSing]: { label: 'Sing', shortcut: 'S' },
    [CardActionType.PlayWithShift]: { label: 'Shift', shortcut: 'H' },
    [CardActionType.PlayWithSingTogether]: { label: 'Sing Together', shortcut: 'T' },
};

const abilityTypeLabelMap: Record<string, string> = {
    triggered: 'Trigger',
    replacementEffect: 'Replace',
    damageModification: 'Mod',
    effect: 'Action',
    constant: 'Passive',
    printedText: '',
};

/** One chip per keyword name; sums `number` across duplicates. Shared abilityUuid only if all entries agree. */
function aggregateKeywordsByName(keywords: Keyword[]): Keyword[] {
    const order: Keyword['name'][] = [];
    const groups = new Map<string, Keyword[]>();
    for (const kw of keywords) {
        const nameKey = String(kw.name);
        if (!groups.has(nameKey)) {
            order.push(kw.name);
            groups.set(nameKey, []);
        }
        groups.get(nameKey)!.push(kw);
    }
    
    return order.map((name) => {
        const nameKey = String(name);
        const group = groups.get(nameKey)!;
        let sum = 0;
        let anyNumber = false;
        for (const kw of group) {
            if (kw.number !== undefined) {
                sum += kw.number;
                anyNumber = true;
            }
        }
        const uuids = group.map((k) => k.abilityUuid);
        const defined = uuids.filter((u): u is string => u !== undefined);
        let abilityUuid: string | undefined;
        if (defined.length === 0) {
            abilityUuid = undefined;
        } else if (defined.every((u) => u === defined[0])) {
            abilityUuid = defined[0];
        } else {
            abilityUuid = undefined;
        }
        return {
            name,
            number: anyNumber ? sum : undefined,
            abilityUuid,
        };
    });
}

const PANEL_WIDTH = 280;
const PANEL_ANCHOR_GAP = 8;
const PANEL_VIEW_MARGIN = 8;

/** Place the menu: try above the card, else below, else nudge within the viewport. */
function computeActionPanelPosition(
    anchor: DOMRect,
    panelWidth: number,
    panelHeight: number,
    viewW: number,
    viewH: number,
): { top: number; left: number } {
    let left = anchor.left + anchor.width / 2 - panelWidth / 2;
    left = Math.max(PANEL_VIEW_MARGIN, Math.min(left, viewW - panelWidth - PANEL_VIEW_MARGIN));

    if (panelHeight + 2 * PANEL_VIEW_MARGIN > viewH) {
        return { top: PANEL_VIEW_MARGIN, left };
    }

    const minY = PANEL_VIEW_MARGIN;
    const maxY = viewH - panelHeight - PANEL_VIEW_MARGIN;
    const aboveTop = anchor.top - panelHeight - PANEL_ANCHOR_GAP;
    const belowTop = anchor.bottom + PANEL_ANCHOR_GAP;
    const bottomFits = (y: number) => y + panelHeight <= viewH - PANEL_VIEW_MARGIN;

    if (aboveTop >= minY && bottomFits(aboveTop)) {
        return { top: aboveTop, left };
    }
    if (belowTop >= minY && bottomFits(belowTop)) {
        return { top: belowTop, left };
    }
    const nudged = Math.max(minY, Math.min(maxY, aboveTop));
    return { top: nudged, left };
}

interface AbilityContentProps {
    title: string;
    gained: boolean | undefined;
}

const AbilityContent: React.FC<AbilityContentProps> = ({ title, gained }) => (
    <>
        {gained && (
            <span
                className="font-black text-white uppercase text-[10px] tracking-wide rounded-sm px-1 py-0.5 mr-1 inline-block leading-none bg-black/50"
            >
                gained
            </span>
        )}
        <FormattedText text={title} />
    </>
);

interface CardActionPanelProps {
    card: ICardData;
    anchorRef: React.RefObject<HTMLElement | null>;
    onAction: (actionType: CardActionType, abilityUuid?: string) => void;
    onClose: () => void;
    /** Same hover preview / click selection as GameCard shift affordance */
    onShiftedCardMouseEnter?: (e: React.MouseEvent<HTMLElement>) => void;
    onShiftedCardMouseLeave?: () => void;
    onShiftedCardClick?: (shiftedCard: ICardData) => void;
    /** Same pile popup as GameCard `UnderCardsIndicator` */
    onUnderCardsClick?: (e: React.MouseEvent<HTMLElement>) => void;
    underCardsSelectable?: boolean;
}

// ---------------------------------------------------------------------------
// NameBar sub-component
// ---------------------------------------------------------------------------

interface NameBarProps {
    card: ICardData;
    colors: { primary: string; secondary: string; tertiary: string };
    inkColor: IInkColor | undefined;
    nameBarGradient: string;
    nameBarHasStats: boolean;
    isDragging: boolean;
    onPointerDown: (e: React.PointerEvent) => void;
}

const NameBar: React.FC<NameBarProps> = ({
    card,
    colors,
    inkColor,
    nameBarGradient,
    nameBarHasStats,
    isDragging,
    onPointerDown,
}) => (
    <div
        className={`flex min-w-0 items-stretch gap-1 pl-1 py-1 min-h-9 touch-none ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
        style={{ background: nameBarGradient }}
        title="Drag to move"
        onPointerDown={onPointerDown}
    >
        {card.cost !== undefined && (
            <InkCostIcon
                cost={card.cost}
                printedCost={card.printedCost}
                inkable={card.inkable ?? false}
                className="shrink-0 self-center"
            />
        )}
        <div className="flex min-h-0 min-w-0 flex-1 basis-0 flex-col justify-center overflow-hidden">
            <span
                className="min-w-0 font-bold text-sm 2xl:text-xs truncate uppercase tracking-wide"
                style={{ color: colors.secondary, textShadow: `0 1px 0 ${colors.tertiary}40` }}
            >
                {card.name}
            </span>
            {card.subtitle && (
                <span className="min-w-0 text-xs truncate" style={{ color: `${colors.secondary}cc` }}>
                    {card.subtitle}
                </span>
            )}
        </div>
        {nameBarHasStats && (
            <div className="flex shrink-0 items-center gap-0 self-center">
                {card.moveCost !== undefined && (
                    <div className="relative size-9 shrink-0">
                        <LocationMoveCostIcon
                            variant={inkColor!}
                            number={card.moveCost}
                            className="size-full"
                        />
                    </div>
                )}
                {card.strength !== undefined && (
                    <div className="relative size-9 shrink-0">
                        <StrengthIcon
                            variant={inkColor!}
                            number={card.strength || 0}
                            additionalNumber={getAdditionalStrength(card.keywords, card.additionalStrength, card.isAttacker ?? false)}
                            className="size-full"
                        />
                    </div>
                )}
                {card.willpower !== undefined && (
                    <div className="relative size-9 shrink-0 top-[1px]">
                        {Number(card.damage) > 0 && (
                            <div style={{
                                position: 'absolute',
                                right: '0',
                                top: '1.1rem',
                                zIndex: 0,
                                background: 'rgba(255,0,0,0.85)',
                                display: 'flex',
                                alignItems: 'center',
                                borderRadius: '0.25rem',
                                justifyContent: 'flex-start',
                            }}>
                                <span style={{
                                    fontFamily: lorcanaNumberFont.style.fontFamily,
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    color: 'white',
                                    padding: '0.15rem',
                                    textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                                }}>
                                    -{card.damage}
                                </span>
                            </div>
                        )}
                        <div className={`relative size-full ${Number(card.damage) > 0 ? 'right-[6px]' : ''}`}>
                            <WillpowerIcon
                                variant={inkColor!}
                                number={card.willpower || 0}
                                additionalNumber={card.additionalWillpower ?? 0}
                                className="size-full"
                            />
                        </div>
                    </div>
                )}
            </div>
        )}
    </div>
);

// ---------------------------------------------------------------------------
// ClassesRow sub-component
// ---------------------------------------------------------------------------

interface ClassesRowProps {
    card: ICardData;
    colors: { primary: string; secondary: string; tertiary: string };
}

const ClassesRow: React.FC<ClassesRowProps> = ({ card, colors }) => {
    const subtypeItems = getSubtypeItems(card);
    const classesGradient = buildInkGradient(card.inkColors ?? [], colors, true);

    return (
        <div
            className="flex items-center justify-center gap-1.5 p-0.5"
            style={{ background: classesGradient }}
        >
            {subtypeItems.map((cls, i) => (
                <React.Fragment key={cls}>
                    {i > 0 && (
                        <span className="text-white/60 text-[10px]">·</span>
                    )}
                    <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wider">
                        {cls}
                    </span>
                </React.Fragment>
            ))}
        </div>
    );
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const CardActionPanel: React.FC<CardActionPanelProps> = ({
    card,
    anchorRef,
    onAction,
    onClose,
    onShiftedCardMouseEnter,
    onShiftedCardMouseLeave,
    onShiftedCardClick,
    onUnderCardsClick,
    underCardsSelectable,
}) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const dragStateRef = useRef<{
        startX: number;
        startY: number;
        startLeft: number;
        startTop: number;
    } | null>(null);

    const clampPanelPosition = (left: number, top: number) => {
        const h = panelRef.current?.offsetHeight ?? 400;
        return {
            left: Math.max(
                PANEL_VIEW_MARGIN,
                Math.min(left, window.innerWidth - PANEL_WIDTH - PANEL_VIEW_MARGIN),
            ),
            top: Math.max(
                PANEL_VIEW_MARGIN,
                Math.min(top, window.innerHeight - h - PANEL_VIEW_MARGIN),
            ),
        };
    };

    const onNameBarPointerDown = (e: React.PointerEvent) => {
        if (e.button !== 0 || position == null) return;
        e.preventDefault();
        dragStateRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            startLeft: position.left,
            startTop: position.top,
        };
        setIsDragging(true);
        const onMove = (ev: PointerEvent) => {
            if (!dragStateRef.current) return;
            const d = dragStateRef.current;
            setPosition(
                clampPanelPosition(
                    d.startLeft + (ev.clientX - d.startX),
                    d.startTop + (ev.clientY - d.startY),
                ),
            );
        };
        const onEnd = () => {
            dragStateRef.current = null;
            setIsDragging(false);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onEnd);
            window.removeEventListener('pointercancel', onEnd);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onEnd);
        window.addEventListener('pointercancel', onEnd);
    };

    const inkColor = card.inkColors?.[0] as IInkColor | undefined;
    const colors = inkColor ? inkColorMap[inkColor] : inkColorMap.steel;

    const nameBarGradient = buildInkGradient(card.inkColors ?? [], colors);

    const nameBarHasStats =
        card.strength !== undefined || card.willpower !== undefined || card.moveCost !== undefined;

    const actions = useMemo(
        () =>
            (card.legalActions || []).filter(
                (a) =>
                    a !== CardActionType.Other &&
                    a !== CardActionType.ActivatedAbility &&
                    actionMeta[a],
            ),
        [card.legalActions],
    );

    const displayKeywords = useMemo(
        () => aggregateKeywordsByName(card.keywords ?? []),
        [card.keywords],
    );

    // Smart position from anchor: prefer above, else below, else nudge. Re-sync on scroll, resize,
    // panel resize, and every frame while open (hand cards move via transforms, not scroll).
    useLayoutEffect(() => {
        const updateFromAnchor = () => {
            const el = anchorRef.current;
            if (!el) return;
            if (dragStateRef.current) return;
            const rect = el.getBoundingClientRect();
            const h = panelRef.current?.offsetHeight || 400;
            const next = computeActionPanelPosition(
                rect,
                PANEL_WIDTH,
                h,
                window.innerWidth,
                window.innerHeight,
            );
            setPosition((prev) => {
                if (
                    prev &&
                    Math.abs(prev.top - next.top) < 0.5 &&
                    Math.abs(prev.left - next.left) < 0.5
                ) {
                    return prev;
                }
                return next;
            });
        };

        updateFromAnchor();

        const panel = panelRef.current;
        const ro = new ResizeObserver(() => updateFromAnchor());
        if (panel) ro.observe(panel);

        let scrollRaf: number | null = null;
        const onScroll = () => {
            if (scrollRaf) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = null;
                updateFromAnchor();
            });
        };
        const onWin = () => updateFromAnchor();

        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', onWin);
        const rafId = requestAnimationFrame(() => {
            requestAnimationFrame(updateFromAnchor);
        });

        // Anchor can move from CSS transforms (e.g. hand fan hover / Framer Motion) without any scroll
        // event on window; keep panel aligned while it is open.
        let syncRafId = 0;
        const syncLoop = () => {
            updateFromAnchor();
            syncRafId = requestAnimationFrame(syncLoop);
        };
        syncRafId = requestAnimationFrame(syncLoop);

        return () => {
            ro.disconnect();
            window.removeEventListener('scroll', onScroll, true);
            window.removeEventListener('resize', onWin);
            cancelAnimationFrame(rafId);
            cancelAnimationFrame(syncRafId);
        };
    }, [anchorRef]);

    // Click-outside to close
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        const timer = setTimeout(() => {
            document.addEventListener('mousedown', handleClickOutside, true);
        }, 0);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('mousedown', handleClickOutside, true);
        };
    }, [onClose]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                onClose();
                return;
            }
            const key = e.key.toUpperCase();
            const matchedAction = actions.find((a) => actionMeta[a]?.shortcut === key);
            if (matchedAction) {
                e.preventDefault();
                e.stopPropagation();
                onAction(matchedAction);
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [actions, onAction, onClose]);



    const panel = (
        <div
            ref={panelRef}
            className="fixed z-[2000] rounded-xl overflow-hidden shadow-2xl border border-white/20"
            style={{
                width: PANEL_WIDTH,
                top: position?.top ?? -9999,
                left: position?.left ?? -9999,
                backgroundColor: '#1a1a2e',
                visibility: position ? 'visible' : 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
        >
            {/* Name Bar — drag handle */}
            <NameBar
                card={card}
                colors={colors}
                inkColor={inkColor}
                nameBarGradient={nameBarGradient}
                nameBarHasStats={nameBarHasStats}
                isDragging={isDragging}
                onPointerDown={onNameBarPointerDown}
            />

            {/* Classes Row */}
            <ClassesRow card={card} colors={colors} />

            {/* Keywords Row (+ under-cards + shifted icons on the right, matching GameCard) */}
            {((card.keywords && card.keywords.length > 0) ||
                (card.shiftedCards && card.shiftedCards.length > 0) ||
                (card.underCards && card.underCards.length > 0)) && (
                <div
                    className="flex flex-row items-center gap-2 px-3 py-1.5"
                    style={{ backgroundColor: `${colors.secondary}20` }}
                >
                    <div className="flex flex-wrap gap-1 flex-1 min-w-0 items-center">
                        {displayKeywords.map((kw: Keyword) => {
                            const plus = (kw.name === KeywordName.Shift || kw.name === KeywordName.Boost || kw.name === KeywordName.UniversalShift || kw.name === KeywordName.PuppyShift) ? ' ' : '+';
                            const label = `${String(kw.name)}${kw.number !== undefined ? `${plus}${kw.number}` : ''}`;
                            const kwStyle = {
                                backgroundColor: `${colors.primary}30`,
                                color: colors.tertiary,
                                border: `1px solid ${colors.tertiary}`,
                            };
                            const legalActivated = kw.abilityUuid
                                ? (card.legalActionDetails?.activatedAbilities ?? []).find(
                                    (ab) => ab.abilityUuid === kw.abilityUuid
                                )
                                : undefined;
                            const key =
                                kw.abilityUuid !== undefined
                                    ? `${String(kw.name)}-${kw.abilityUuid}`
                                    : String(kw.name);

                            if (legalActivated) {
                                return (
                                    <button
                                        key={key}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onAction(CardActionType.ActivatedAbility, legalActivated.abilityUuid);
                                        }}
                                        className="relative text-[10px] font-semibold rounded px-1.5 py-0.5 uppercase tracking-wider cursor-pointer overflow-hidden"
                                        style={kwStyle}
                                    >
                                        <span className="absolute inset-0 rounded animate-pulse bg-white/30" />
                                        <span className="relative flex items-center gap-1">
                                            {label}
                                            <MousePointerClick size={16} className="shrink-0" />
                                        </span>
                                    </button>
                                );
                            }

                            return (
                                <span
                                    key={key}
                                    className="text-[10px] font-semibold rounded px-1.5 py-0.5 uppercase tracking-wider"
                                    style={kwStyle}
                                >
                                    {label}
                                </span>
                            );
                        })}
                    </div>
                    {card.underCards && card.underCards.length > 0 && onUnderCardsClick && (
                        <div className="flex shrink-0 items-center">
                            <UnderCardsIndicator
                                layout="inline"
                                count={card.underCards.length}
                                onClick={(e) => {
                                    onUnderCardsClick(e);
                                    onClose();
                                }}
                                zone={card.zone}
                                selectable={underCardsSelectable ?? false}
                                position="bottom"
                            />
                        </div>
                    )}
                    {card.shiftedCards && card.shiftedCards.length > 0 && (
                        <div className="flex shrink-0 gap-1 items-center">
                            {card.shiftedCards.map((shiftedCard: ICardData) => (
                                <button
                                    key={`panel-shifted-${shiftedCard.uuid}`}
                                    type="button"
                                    className="z-[3] flex items-center justify-center rounded-md bg-black/50 aspect-square w-7 hover:bg-black/80 hover:scale-[1.3] transition-transform shrink-0 p-0 border-0"
                                    style={{
                                        cursor: shiftedCard.selectable ? 'pointer' : 'normal',
                                        backgroundColor: `${colors.primary}30`,
                                        color: colors.tertiary,
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onShiftedCardClick?.(shiftedCard);
                                    }}
                                    onMouseEnter={onShiftedCardMouseEnter}
                                    onMouseLeave={onShiftedCardMouseLeave}
                                    data-card-url={s3URLByCard(shiftedCard)}
                                    data-card-type={shiftedCard.printedType}
                                    data-card-id={
                                        shiftedCard.setId
                                            ? `${shiftedCard.setId.set}_${shiftedCard.setId.number}`
                                            : shiftedCard.id
                                    }
                                >
                                    <span
                                        className="w-full aspect-square bg-contain bg-no-repeat bg-center shrink-0"
                                        style={{ backgroundImage: 'url(/lorcana/game/shift.svg)' }}
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Effects / Unimplemented warning */}
            {card.unimplemented ? (
                <div
                    style={{ backgroundColor: '#efd28c' }}
                    className="p-2 flex flex-row items-center gap-2"
                >
                    <div
                        className="shrink-0 bg-contain bg-no-repeat bg-center"
                        style={{ backgroundImage: 'url(/not-implemented.svg)', width: 28, height: 28 }}
                    />
                    <p className="text-xs text-black leading-snug m-0">
                        This card is not fully implemented yet and may not function properly.
                    </p>
                </div>
            ) : (() => {
                const effects = (card.cardAbilities ?? []).map((a) => ({
                    title: a.title,
                    typeLabel: abilityTypeLabelMap[a.abilityType] ?? a.abilityType,
                    gained: a.gained,
                    abilityUuid: a.abilityUuid,
                }));
                const showQuestLore = !!card.questValue;
                if (!effects.length && !showQuestLore) return null;
                return (
                    <div style={{ backgroundColor: '#efd28c' }} className="p-2 flex flex-row gap-1">
                        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                            {effects.map((a, i) => {
                                const legalActivated = a.abilityUuid
                                    ? (card.legalActionDetails?.activatedAbilities ?? []).find(
                                        (ab) => ab.abilityUuid === a.abilityUuid
                                    )
                                    : undefined;
                                const isClickable = !!legalActivated;

                                return isClickable ? (
                                    <button
                                        key={i}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onAction(CardActionType.ActivatedAbility, legalActivated.abilityUuid);
                                        }}
                                        className="relative text-xs text-black leading-snug m-0 text-left w-full rounded hover:bg-black/10 border border-[#1a1a2e8a] transition-colors cursor-pointer p-2 -mx-0.5"
                                    >
                                        <span className="absolute inset-0 rounded animate-pulse bg-white/50" />
                                        <span className="relative">
                                            <AbilityContent title={a.title} gained={a.gained} />
                                        </span>
                                    </button>
                                ) : (
                                    <p key={i} className="text-xs text-black leading-snug m-0 p-1">
                                        <AbilityContent title={a.title} gained={a.gained} />
                                    </p>
                                );
                            })}
                        </div>
                        {showQuestLore && (
                            <div className="flex flex-col items-center justify-center shrink-0">
                                {Array.from({ length: card.questValue ?? 0 }).map((_, i) => (
                                    <Image key={i} src={card.printedType === 'location' ? '/lorcana/game/point_location.png' : '/lorcana/game/point.png'} alt="lore" width={15} height={15} />
                                ))}
                            </div>
                        )}
                    </div>
                );
            })()}

            {/* Separator */}
            <div className="h-px" style={{ backgroundColor: `${colors.primary}40` }} />

            {/* Action Buttons */}
            <div className="p-1 flex flex-wrap gap-1">
                {actions.map((actionType, index) => {
                    const meta = actionMeta[actionType];
                    const label = meta?.label ?? actionType;
                    const shortcut = meta?.shortcut;
                    const isOddLast = actions.length % 2 !== 0 && index === actions.length - 1;
                    return (
                        <button
                            key={actionType}
                            onClick={(e) => {
                                e.stopPropagation();
                                onAction(actionType);
                            }}
                            className="flex items-center justify-between p-2 rounded-lg text-sm text-white/90 hover:bg-white/10 transition-colors cursor-pointer text-left"
                            style={{ flexBasis: isOddLast ? '100%' : 'calc(50% - 0.125rem)' }}
                        >
                            <span>{label}</span>
                            {shortcut && (
                                <kbd className="text-[10px] text-white/40 bg-white/10 rounded px-1.5 py-0.5 ml-2">
                                    {shortcut}
                                </kbd>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    return createPortal(panel, document.body);
};

export default CardActionPanel;

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { CardActionType, ICardData, IInkColor, Keyword, KeywordName } from './CardTypes';
import StrengthIcon from './StrengthIcon';
import WillpowerIcon from './WillpowerIcon';
import LocationMoveCostIcon from './LocationMoveCostIcon';
import FormattedText from '../FormattedText';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';


const inkColorMap: Record<IInkColor, { primary: string; secondary: string; tertiary: string }> = {
    amber: { primary: '#f3b413', secondary: '#8e4923', tertiary: '#ffdda2' },
    emerald: { primary: '#689f4a', secondary: '#114115', tertiary: '#bbd8a3' },
    amethyst: { primary: '#927a9b', secondary: '#30203c', tertiary: '#d0c3da' },
    ruby: { primary: '#d22138', secondary: '#5a352d', tertiary: '#e9b6ba' },
    sapphire: { primary: '#05addd', secondary: '#155e6a', tertiary: '#bedfea' },
    steel: { primary: '#9daaad', secondary: '#3a494b', tertiary: '#dce0e6' },
};

const actionLabels: Record<string, (card: ICardData) => string> = {
    [CardActionType.Play]: (card) => `Play${card.cost !== undefined ? ` (${card.cost})` : ''}`,
    [CardActionType.Ink]: () => 'Ink',
    [CardActionType.Quest]: () => 'Quest',
    [CardActionType.Challenge]: () => 'Challenge',
    [CardActionType.MoveToLocation]: () => 'Move to Location',
    [CardActionType.PlayWithSing]: () => 'Sing',
    [CardActionType.PlayWithShift]: () => 'Shift',
    [CardActionType.PlayWithSingTogether]: () => 'Sing Together',
};

const actionShortcuts: Record<string, string> = {
    [CardActionType.Play]: 'P',
    [CardActionType.Ink]: 'I',
    [CardActionType.Quest]: 'Q',
    [CardActionType.Challenge]: 'C',
    [CardActionType.MoveToLocation]: 'L',
    [CardActionType.PlayWithSing]: 'S',
    [CardActionType.PlayWithShift]: 'H',
    [CardActionType.PlayWithSingTogether]: 'T',
};

const getAdditionalStrength = (keywords: Keyword[] | undefined, additionalStrength: number | undefined, isAttacking: boolean): number => {
    if (!isAttacking || !keywords) {
        return additionalStrength ?? 0;
    }
    return (additionalStrength ?? 0) + keywords
        .filter(keyword => keyword.name === KeywordName.Challenger)
        .reduce((acc: number, { number }) => acc + (number ?? 0), 0);
};

const PANEL_WIDTH = 280;

interface CardActionPanelProps {
    card: ICardData;
    anchorEl: HTMLElement | null;
    onAction: (actionType: CardActionType) => void;
    onClose: () => void;
}

const CardActionPanel: React.FC<CardActionPanelProps> = ({ card, anchorEl, onAction, onClose }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

    const inkColor = card.inkColors?.[0] as IInkColor | undefined;
    const colors = inkColor ? inkColorMap[inkColor] : inkColorMap.steel;

    // Build gradient using all ink colors (one stop per color)
    const gradientColors = (card.inkColors?.length ?? 0) > 1
        ? card.inkColors.map((c, i) => {
            const pct = Math.round((i / (card.inkColors.length - 1)) * 100);
            return `${inkColorMap[c as IInkColor]?.primary ?? '#9daaad'} ${pct}%`;
        }).join(', ')
        : `${colors.primary}, ${colors.tertiary}`;
    const nameBarGradient = `linear-gradient(135deg, ${gradientColors})`;

    const actions = (card.legalActions || []).filter(
        (a) => a !== CardActionType.Other && actionLabels[a]
    );

    // Calculate position based on anchor element
    useEffect(() => {
        if (!anchorEl) return;
        const rect = anchorEl.getBoundingClientRect();
        const panelHeight = panelRef.current?.offsetHeight || 400;

        // Center horizontally on the card, clamp to viewport
        let left = rect.left + rect.width / 2 - PANEL_WIDTH / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - PANEL_WIDTH - 8));

        // Always above the card
        const top = rect.top - panelHeight - 8;

        setPosition({ top, left });
    }, [anchorEl]);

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
            const matchedAction = actions.find((a) => actionShortcuts[a] === key);
            if (matchedAction) {
                e.preventDefault();
                e.stopPropagation();
                onAction(matchedAction);
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [actions, onAction, onClose]);



    console.log('card', card);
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
            {/* Name Bar */}
            <div
                className="flex items-center justify-between px-3 py-2"
                style={{
                    background: nameBarGradient,
                }}
            >
                <div className="flex flex-col min-w-0 flex-1">
                    <span
                        className="font-bold text-sm truncate uppercase tracking-wide"
                        style={{ color: colors.secondary, textShadow: `0 1px 0 ${colors.tertiary}40` }}
                    >
                        {card.name}
                    </span>
                    {card.subtitle && (
                        <span className="text-xs truncate" style={{ color: `${colors.secondary}cc` }}>
                            {card.subtitle}
                        </span>
                    )}
                </div>
                {(card.strength !== undefined || card.willpower !== undefined || card.moveCost !== undefined) && (
                    <div className="flex items-center gap-0 shrink-0 ml-2">
                        {card.moveCost !== undefined && (
                            <LocationMoveCostIcon variant={inkColor!} number={card.moveCost} width={36} height={36} />
                        )}
                        {card.strength !== undefined && (
                            <div className="relative top-[-1px]">
                                <StrengthIcon
                                    variant={inkColor!}
                                    number={card.strength || 0}
                                    additionalNumber={getAdditionalStrength(card.keywords, card.additionalStrength, card.isAttacker ?? false)}
                                    width={36}
                                    height={36}
                                />
                            </div>
                        )}
                        {card.willpower !== undefined && (
                            <div style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
                                {Number(card.damage) > 0 && (
                                    <div style={{
                                        position: 'absolute',
                                        right: '-0.8rem',
                                        bottom: '0.5rem',
                                        zIndex: 0,
                                        width: '1.6rem',
                                        height: '1.6rem',
                                        background: 'linear-gradient(270deg, rgba(255,0,0,0) 0%, rgba(255,0,0,0.85) 55%, #FF0000 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-start',
                                    }}>
                                        <span style={{
                                            fontFamily: lorcanaNumberFont.style.fontFamily,
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            color: 'white',
                                            paddingLeft: '0.25rem',
                                            textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                                        }}>
                                            -{card.damage}
                                        </span>
                                    </div>
                                )}
                                <div className="relative left-[-6px]">
                                    <WillpowerIcon
                                        variant={inkColor!}
                                        number={card.willpower || 0}
                                        additionalNumber={card.additionalWillpower ?? 0}
                                        width={36}
                                        height={36}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Classes Row */}
            {(() => {
                const classes: string[] = ['Storyborn', 'Hero', 'Villain'];
                const items = classes.length > 0 ? classes : card.printedType ? [card.printedType] : [];
                const classesGradient = (card.inkColors?.length ?? 0) > 1
                    ? `linear-gradient(135deg, ${card.inkColors.map((c, i) => {
                        const pct = Math.round((i / (card.inkColors.length - 1)) * 100);
                        return `${inkColorMap[c as IInkColor]?.primary ?? '#9daaad'} ${pct}%`;
                    }).join(', ')})`
                    : colors.primary;
                return (
                    <div
                        className="flex items-center justify-center gap-1.5 p-1"
                        style={{ background: classesGradient }}
                    >
                        {items.map((cls, i) => (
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
            })()}

            {/* Keywords Row */}
            {card.keywords && card.keywords.length > 0 && (
                <div
                    className="flex flex-wrap gap-1 px-3 py-1.5"
                    style={{ backgroundColor: `${colors.secondary}20` }}
                >
                    {card.keywords.map((kw: Keyword, i: number) => (
                        <span
                            key={i}
                            className="text-[10px] font-semibold rounded px-1.5 py-0.5 uppercase tracking-wider"
                            style={{
                                backgroundColor: `${colors.primary}30`,
                                color: colors.tertiary,
                                border: `1px solid ${colors.primary}50`,
                            }}
                        >
                            {String(kw.name)}{kw.number !== undefined ? ` +${kw.number}` : ''}
                        </span>
                    ))}
                </div>
            )}

            {/* Effects */}
            {(() => {
                const effects = [
                    { title: 'Bodyguard', text: 'This character may enter play exerted. Opponents must challenge them first.' },
                    { title: 'Stands His Ground', text: '<EXERT> This character can\'t challenge.' },
                ];
                if (!effects.length) return null;
                return (
                    <div style={{ backgroundColor: '#efd28c' }} className="p-2 flex flex-row gap-1">
                        <div className="flex flex-col gap-1.5 flex-1">
                        {effects.map((effect, i) => (
                            <p key={i} className="text-xs text-black leading-snug m-0">
                                {effect.title && (
                                    <strong
                                        className="font-black text-white uppercase text-[10px] tracking-wide rounded-sm px-1 py-0.5 mr-1 inline-block leading-none bg-black/70"
                                    >
                                        {effect.title}
                                    </strong>
                                )}
                                <FormattedText text={effect.text} />
                            </p>
                        ))}
                        </div>
                        {!!card.questValue && (
                            <div className="flex flex-col items-center justify-center shrink-0">
                                {Array.from({ length: card.questValue }).map((_, i) => (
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
            <div className="p-1.5 flex flex-wrap gap-1">
                {actions.map((actionType, index) => {
                    const label = actionLabels[actionType]?.(card) ?? actionType;
                    const shortcut = actionShortcuts[actionType];
                    const isOddLast = actions.length % 2 !== 0 && index === actions.length - 1;
                    return (
                        <button
                            key={actionType}
                            onClick={(e) => {
                                e.stopPropagation();
                                onAction(actionType);
                            }}
                            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-white/90 hover:bg-white/10 transition-colors cursor-pointer text-left"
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

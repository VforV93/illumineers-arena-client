'use client';

import React, { useState, useRef, useEffect } from 'react';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';
import CardPreviewPopover from './CardPreviewPopover';
import { ICardVariantMap, IVariantArt } from '@/app/_hooks/data/variants';
import { Sparkles, X, Trash2, Minus, Plus } from 'lucide-react';
import { parseSetId, previewCardImageFallbackBackground } from './cardUtils';
import { s3URLByCardId } from '@/app/_utils/s3Utils';
import { BlackTooltip } from './BlackTooltip';
import { SetCodeMap } from '@/app/_constants/constants';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/app/_components/ui/dialog';
import { Button } from '@/app/_components/ui/button';
import { cn } from '@/lib/utils';
import UpgradeButton from '../UpgradeButton';
import { isCardVariantMapAvailable, Role } from '@/app/_utils/roleUtils';
import { isHolo } from './HoloUtils';
import { Rarity } from './CardTypes';

interface PreviewCardWithVariantProps {
    type: string;
    count: number;
    url: string;
    cardId?: string;
    variantMap?: ICardVariantMap;
    selectedVariantId?: string;
    onVariantChange?: (cardId: string, newVariantId: string, rarity: Rarity, effect?: string) => void;
    onRemoveCard?: (cardId: string) => void;
    onIncrementCard?: (cardId: string) => void;
    onDecrementCard?: (cardId: string) => void;
    notImplemented?: boolean;
    role?: Role;
    isNew?: boolean;
    size?: 'sm' | 'md';
    /** When set, overrides the default width from `size` (e.g. `w-20 md:w-32` for Add-cards: small below `md`, `md` width from `md` up). */
    containerClassName?: string;
    showCount?: boolean;
    /** Close hover preview when any scrollable ancestor scrolls (e.g. Add card grid). Avoids fighting overflow scroll. */
    closePreviewOnScroll?: boolean;
    /** Used as the visible background under card art until the image loads or if it fails. */
    inkColors?: string[];
}

const PreviewCardWithVariant: React.FC<PreviewCardWithVariantProps> = ({
    type,
    count,
    url,
    cardId,
    variantMap,
    selectedVariantId,
    onVariantChange,
    onRemoveCard,
    onIncrementCard,
    onDecrementCard,
    notImplemented = false,
    role = Role.Common,
    isNew = false,
    size = 'md',
    containerClassName,
    showCount = true,
    closePreviewOnScroll = false,
    inkColors,
}) => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const hoverTimeout = useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    const [variantDialogOpen, setVariantDialogOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<string>(selectedVariantId || cardId || '');

    useEffect(() => {
        setTimeout(() => {
            setSelectedVariant(selectedVariantId || cardId || '');
        }, 100);
    }, [selectedVariantId, cardId]);

    const hasVariantOptions = cardId && variantMap ? _hasVariants(cardId, variantMap) : false;
    const variants = hasVariantOptions && cardId && variantMap ? _getVariantsForCard(cardId, variantMap) : [];

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');
        if (!imageUrl) return;
        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
        }, 100);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };

    useEffect(() => {
        if (!closePreviewOnScroll || !anchorElement) return undefined;

        const closeOnScroll = () => {
            clearTimeout(hoverTimeout.current);
            setAnchorElement(null);
            setPreviewImage(null);
        };

        const scrollTargets: (HTMLElement | Window)[] = [];
        let node: HTMLElement | null = anchorElement.parentElement;
        while (node) {
            const { overflowY, overflowX } = getComputedStyle(node);
            if (/(auto|scroll|overlay)/.test(`${overflowY}${overflowX}`)) {
                scrollTargets.push(node);
            }
            node = node.parentElement;
        }
        scrollTargets.push(window);

        scrollTargets.forEach((el) => el.addEventListener('scroll', closeOnScroll, { passive: true }));
        return () => scrollTargets.forEach((el) => el.removeEventListener('scroll', closeOnScroll));
    }, [closePreviewOnScroll, anchorElement]);

    const handleVariantButtonClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setVariantDialogOpen(true);
    };

    const handleSelectVariant = (variantId: string, rarity: Rarity, effect?: string) => {
        setSelectedVariant(variantId);
        if (cardId) {
            onVariantChange?.(cardId, variantId, rarity, effect);
        }
        setVariantDialogOpen(false);
    };

    return (
        <>
            <div
                className={cn(
                    'rounded-lg flex flex-col items-center relative transition-transform',
                    containerClassName ?? (size === 'sm' ? 'w-20' : 'w-32'),
                    isNew &&
                        'ring-2 ring-amber-400 ring-offset-2 ring-offset-background shadow-[0_0_16px_rgba(251,191,36,0.65)]',
                )}
            >
                <div
                    className="rounded-sm border-border relative bg-cover bg-center bg-no-repeat aspect-[1/1.4] w-full box-border shadow-sm"
                    style={{
                        backgroundColor: previewCardImageFallbackBackground(inkColors),
                        backgroundImage: `url(${url})`,
                    }}
                    onMouseEnter={handlePreviewOpen}
                    onMouseLeave={handlePreviewClose}
                    data-card-url={url}
                />
                {(onRemoveCard && cardId) || hasVariantOptions ? (
                    <div className="absolute top-1.5 right-1.5 flex flex-col items-end gap-1 z-[2]">
                        {onRemoveCard && cardId && (
                            <button
                                type="button"
                                className="w-7 h-7 rounded-full bg-red-500/90 border-2 border-white/80 flex items-center justify-center text-white shadow-md hover:bg-red-500 hover:scale-105 transition-transform cursor-pointer"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveCard(cardId);
                                }}
                                title="Remove from deck"
                                aria-label="Remove from deck"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                        {hasVariantOptions && (
                            <button
                                type="button"
                                className="w-7 h-7 rounded-full bg-amber-300/90 border-2 border-white/80 flex items-center justify-center shadow-md hover:bg-amber-300 hover:scale-105 transition-all cursor-pointer text-black"
                                onClick={handleVariantButtonClick}
                                title="Change card variant"
                                aria-label="Change card variant"
                            >
                                <Sparkles className="w-4 h-4 fill-current stroke-[2.5]" strokeWidth={2.5} />
                            </button>
                        )}
                    </div>
                ) : null}
                {notImplemented && (
                    <BlackTooltip
                        title="This card is not fully implemented yet and may not function properly."
                        placement="top"
                    >
                        <div
                            className="absolute top-1/4 left-1/4 w-1/2 h-1/2 bg-[url(/not-implemented.svg)] bg-contain bg-center bg-no-repeat"
                            role="img"
                            aria-label="Not implemented"
                        />
                    </BlackTooltip>
                )}

                {showCount && (
                    (onIncrementCard && cardId) || (onDecrementCard && cardId) ? (
                        <div className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 flex items-center gap-1 z-[2]">
                            {onDecrementCard && cardId && (
                                <button
                                    type="button"
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs text-white hover:bg-slate-700"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDecrementCard(cardId);
                                    }}
                                    title="Decrease count"
                                    aria-label="Decrease count"
                                >
                                    <Minus className="w-3 h-3" />
                                </button>
                            )}
                            <div
                                className={cn(
                                    'relative w-[2.2rem] aspect-square flex bg-white items-center justify-center',
                                    'before:content-[""] before:absolute before:top-0.5 before:left-0.5 before:right-0.5 before:bottom-0.5 before:bg-black before:-z-10',
                                    '[clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)]',
                                    'before:[clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)]'
                                )}
                            >
                                <span
                                    className={cn(
                                        'text-white text-[1.2em] font-bold flex items-center justify-center h-full [text-shadow:0_0_3px_black]',
                                        lorcanaNumberFont.className
                                    )}
                                >
                                    {count}
                                </span>
                            </div>
                            {onIncrementCard && cardId && (
                                <button
                                    type="button"
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs text-white hover:bg-slate-700"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onIncrementCard(cardId);
                                    }}
                                    title="Increase count"
                                    aria-label="Increase count"
                                >
                                    <Plus className="w-3 h-3" />
                                </button>
                            )}
                        </div>
                    ) : (
                        <div
                            className={cn(
                                'absolute w-[2.2rem] aspect-square flex bottom-[-5px] left-1/2 -translate-x-1/2 bg-white items-center justify-center z-[2]',
                                'before:content-[""] before:absolute before:top-0.5 before:left-0.5 before:right-0.5 before:bottom-0.5 before:bg-black before:-z-10',
                                '[clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)]',
                                'before:[clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)]'
                            )}
                        >
                            <span
                                className={cn(
                                    'text-white text-[1.2em] font-bold flex items-center justify-center h-full [text-shadow:0_0_3px_black]',
                                    lorcanaNumberFont.className
                                )}
                            >
                                {count}
                            </span>
                        </div>
                    )
                )}
            </div>

            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                previewImage={previewImage}
                cardType={type}
                placement="left"
            />

            <Dialog open={variantDialogOpen} onOpenChange={setVariantDialogOpen}>
                <DialogContent className="max-w-[600px] max-h-[90vh] flex flex-col p-6 gap-4">
                    <DialogHeader>
                        <DialogTitle className="text-center">
                            Select Card Variant Art
                        </DialogTitle>
                        <DialogDescription className="text-center">
                            Choose which variant version of this card to use.
                        </DialogDescription>
                    </DialogHeader>
                    {(role === Role.Common || role === Role.Legendary) && (
                        <div className="p-3 rounded-lg bg-muted border border-border flex flex-row justify-between items-center gap-4">
                            <p className="text-muted-foreground text-sm">
                                Card variant customization is available for{' '}
                                <strong className="text-foreground">Enchanted</strong> roles. Upgrade to unlock all card variants (including ✨holographic ones) and support the project.
                            </p>
                            <UpgradeButton />
                        </div>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={() => setVariantDialogOpen(false)}
                        aria-label="Close"
                    >
                        <X className="h-4 w-4" />
                    </Button>

                    <div className="overflow-y-auto flex-1 -mx-1 pr-2">
                        {variants.map((variant) => {
                            const { number, set } = extractInfoFromCardId(variant.id);
                            return (
                                <button
                                    type="button"
                                    disabled={!isCardVariantMapAvailable(role)}
                                    key={variant.id}
                                    className={cn(
                                        'w-full py-4 my-2 px-4 rounded-lg border cursor-pointer transition-colors flex gap-4 items-center text-left',
                                        'border-border bg-card text-card-foreground shadow-sm',
                                        'hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                                        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-card disabled:hover:text-card-foreground',
                                        selectedVariant === variant.id &&
                                            'border-primary bg-primary/10 ring-2 ring-primary/20'
                                    )}
                                    onClick={() => handleSelectVariant(variant.id, variant.rarity, variant.effect)}
                                >
                                    <div
                                        className="w-20 aspect-[1/1.4] rounded-sm bg-cover bg-center shrink-0 border-border"
                                        style={{ backgroundImage: `url(${s3URLByCardId(variant.id)})` }}
                                    />
                                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                                        { isHolo(variant.rarity, variant?.effect) && (
                                            <BlackTooltip title="holo effect in game" placement="right">
                                                <span className="card-holo-tag text-[0.625rem] font-bold relative z-[2]">
                                                    ✨ Holographic ✨
                                                </span>
                                            </BlackTooltip>
                                        )}
                                        <span className="font-semibold leading-none tracking-tight">
                                            {rarityName(variant.rarity)} Version
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            Card #{number} - {set}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}

                        <p className="text-muted-foreground text-sm text-center mt-4">
                            Total versions: {variants.length}
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default PreviewCardWithVariant;

const extractInfoFromCardId = (cardId: string): { number: string; set: string } => {
    const { set: setCode, number } = parseSetId(cardId);
    return { number, set: SetCodeMap[setCode as keyof typeof SetCodeMap].name };
};

const rarityName = (rarity: Rarity): string => {
    return rarity.toString().split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const _getVariantsForCard = (cardId: string, variantMap: ICardVariantMap): IVariantArt[] => {
    const entry = variantMap.find((item) => item.id === cardId);
    return entry?.variants || [];
};

const _hasVariants = (cardId: string, variantMap: ICardVariantMap): boolean => {
    const arts = _getVariantsForCard(cardId, variantMap);
    return arts.length > 0;
};

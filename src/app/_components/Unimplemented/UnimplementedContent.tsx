'use client';

import React from 'react';
import type { PopoverOrigin } from '@mui/material';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { IPreviewCard, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { useUnimplementedCardsQuery } from '@/app/_hooks/queries';

const ALL_INK_COLORS: IInkColor[] = ['amber', 'emerald', 'amethyst', 'ruby', 'sapphire', 'steel'];

const popoverConfig = (): { anchorOrigin: PopoverOrigin; transformOrigin: PopoverOrigin } => ({
    anchorOrigin: { vertical: 'center', horizontal: -5 },
    transformOrigin: { vertical: 'center', horizontal: 'right' },
});

export const UnimplementedContent: React.FC = () => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [previewCardType, setPreviewCardType] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    const {
        unimplementedCards,
        filteredCards,
        availableSets,
        setFilter,
        setSetFilter,
        searchQuery,
        setSearchQuery,
        selectedInkColors,
        setSelectedInkColors,
        isLoading,
        isError,
    } = useUnimplementedCardsQuery();

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>, cardType: string) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');
        if (!imageUrl) return;
        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
            setPreviewCardType(cardType);
        }, 200);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };

    const handleInkColorToggle = (color: IInkColor) => {
        setSelectedInkColors(prev =>
            prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
        );
    };

    return (
        <div className="w-full h-full flex flex-col overflow-y-hidden">
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-xl sm:rounded-[18px] bg-black/50 backdrop-blur-md shadow-xl p-4 sm:p-6 text-foreground border border-white/10">
                {/* Filters */}
                <div className="w-full flex flex-wrap items-center justify-center gap-4 mb-4">
                <div className="flex items-center justify-center ml-0 sm:ml-16">
                    <h3 className="text-base font-semibold text-foreground mr-2">Set filter</h3>
                    <AppSelect
                        value={setFilter}
                        onValueChange={setSetFilter}
                        placeholder="Set"
                        options={[
                            { value: 'All', label: 'All' },
                            ...availableSets
                                .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
                                .map((set) => ({ value: set.label, label: set.name })),
                        ]}
                        className="w-[180px] ml-2"
                    />
                </div>
                <div className="flex items-center justify-center ml-0 sm:ml-16">
                    <h3 className="text-base font-semibold text-foreground mr-2">Find card</h3>
                    <AppInput
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name..."
                        className="w-[280px] sm:w-[300px] ml-2"
                    />
                </div>
                <div className="flex items-center justify-center gap-2 ml-0 sm:ml-16">
                    <h3 className="text-base font-semibold text-foreground">Ink colors</h3>
                    {ALL_INK_COLORS.map((color) => (
                        <button
                            key={color}
                            type="button"
                            onClick={() => handleInkColorToggle(color)}
                            className="w-11 h-11 bg-contain bg-no-repeat bg-center border-2 border-transparent rounded-full cursor-pointer transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            style={{
                                backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                ...(selectedInkColors.includes(color)
                                    ? { filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.9)) drop-shadow(0 0 4px rgba(255,255,255,0.8)) drop-shadow(0 0 8px rgba(255,255,255,0.6))' }
                                    : {}),
                            }}
                            title={color.charAt(0).toUpperCase() + color.slice(1)}
                        />
                    ))}
                </div>
            </div>

            <div className="w-full border-t border-border" />

            <p className="text-sm text-foreground text-center my-2">
                {isLoading && 'Loading cards...'}
                {isError && 'Error loading cards.'}
                {!isLoading && !isError &&
                    `Showing ${filteredCards.length} of ${unimplementedCards.length} cards`}
            </p>

            <div className="w-full flex-1 overflow-y-auto min-h-0">
                <div className="rounded-[1.1em] h-full w-full flex flex-col bg-transparent">
                    <div className="flex flex-wrap justify-center gap-4 p-4">
                        {filteredCards.map((card: IPreviewCard) => (
                            <div
                                key={card.id}
                                className="bg-black rounded-lg w-32 flex flex-col items-center"
                            >
                                <div
                                    className={card.types === 'base'
                                        ? 'rounded-lg bg-cover w-40 aspect-[1.39] flex justify-center items-center relative border-2 border-transparent box-border cursor-pointer'
                                        : 'rounded-lg relative bg-cover bg-no-repeat aspect-[0.718] w-full border-2 border-transparent box-border cursor-pointer'}
                                    style={{ backgroundImage: `url(${s3CardImageURL(card)})` }}
                                    onMouseEnter={(e) => handlePreviewOpen(e, card.types)}
                                    onMouseLeave={handlePreviewClose}
                                    data-card-url={s3CardImageURL(card)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            </div>

            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                previewImage={previewImage}
                cardType={previewCardType || ''}
                anchorOrigin={popoverConfig().anchorOrigin}
                transformOrigin={popoverConfig().transformOrigin}
            />
        </div>
    );
};

export default UnimplementedContent;

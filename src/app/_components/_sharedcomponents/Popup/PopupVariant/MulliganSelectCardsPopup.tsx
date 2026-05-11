'use client';

import { type ReactNode, useMemo } from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { PerCardButton, SelectCardsPopup } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import { CardStyle, ICardData } from '../../Cards/CardTypes';
import GameCard from '../../Cards/GameCard';
import { PlayerTimerBadge } from '@/app/_components/_sharedcomponents/PlayerTimer/PlayerTimerBadge';
import { GamePromptButton } from '@/app/_components/Gameboard/_shared/GamePromptButton';
import { cn } from '@/lib/utils';

interface MulliganSelectCardsPopupModalProps {
    data: SelectCardsPopup;
}

/** Even rotation spread for a fan of `count` cards (degrees). */
function fanRotations(count: number): number[] {
    if (count <= 0) return [];
    if (count === 1) return [0];
    const spread = count >= 7 ? 17 : count >= 5 ? 15 : count === 4 ? 13 : 11;
    const step = (2 * spread) / (count - 1);
    return Array.from({ length: count }, (_, i) => -spread + i * step);
}

interface MulliganFanRowProps {
    cards: ICardData[];
    clickDisabled: () => boolean;
    perCardButtons: PerCardButton[];
    onCardClick: (cardUuid: string) => void;
    renderButtons: (cardUuid: string, buttons: PerCardButton[]) => ReactNode;
}

function MulliganFanRow({
    cards,
    clickDisabled,
    perCardButtons,
    onCardClick,
    renderButtons,
}: MulliganFanRowProps) {
    const rotations = useMemo(() => fanRotations(cards.length), [cards.length]);

    if (cards.length === 0) return null;

    return (
        <div className="flex flex-row flex-nowrap items-end justify-center px-1">
            {cards.map((card, index) => {
                const deg = rotations[index] ?? 0;
                const arcLift = Math.round(Math.abs(deg) * 0.35);
                return (
                    <div
                        key={card.uuid}
                        className={cn(
                            'relative flex shrink-0 flex-col items-center gap-2 origin-bottom',
                            index > 0 && '-ml-[clamp(1.25rem,7vw,3rem)]'
                        )}
                        style={{
                            transform: `rotate(${deg}deg) translateY(${arcLift}px)`,
                            zIndex: index + 1,
                        }}
                    >
                        <div className="w-[clamp(7rem,min(26vw,11rem),12rem)]">
                            <GameCard
                                cardStyle={CardStyle.Prompt}
                                card={{
                                    ...card,
                                    selectable:
                                        card.selectionState === 'selectable' ||
                                        card.selectionState === 'selected',
                                    selected: card.selectionState === 'selected',
                                }}
                                onClick={() => onCardClick(card.uuid)}
                                disabled={clickDisabled()}
                            />
                        </div>
                        {card.displayText && (
                            <span className="max-w-[min(12rem,28vw)] truncate text-center text-xs text-white/80 drop-shadow-md sm:text-sm">
                                {card.displayText}
                            </span>
                        )}
                        {perCardButtons.length > 0 && (
                            <div className="max-w-[min(12rem,90vw)]">{renderButtons(card.uuid, perCardButtons)}</div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export function MulliganSelectCardsPopupModal({ data }: MulliganSelectCardsPopupModalProps) {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();

    const playerState = gameState?.players?.[connectedPlayer];
    const timeRemaining = playerState?.timeRemaining as number | undefined;
    const timeRemainingStatus = playerState?.timeRemainingStatus as string | undefined;

    const selectableCards = data.cards.filter((card) => card.selectionState !== 'invalid');
    const invalidCards = data.cards.filter((card) => card.selectionState === 'invalid');

    const clickDisabled = () => data.perCardButtons.length > 0;

    const handleCardClick = (cardUuid: string) => {
        if (!clickDisabled()) {
            sendGameMessage(['menuButton', cardUuid, data.uuid]);
        }
    };

    const renderButtons = (cardUuid: string, buttons: PerCardButton[]) => (
        <div className="flex flex-col gap-2">
            {buttons.map((button, index) => (
                <AppButton
                    key={`${button.arg}:${index}`}
                    variant="secondary"
                    onClick={() => {
                        sendGameMessage([button.command, button.arg, cardUuid, data.uuid]);
                    }}
                >
                    {button.text}
                </AppButton>
            ))}
        </div>
    );

    const mulliganRowSplit = useMemo(() => {
        const sel = data.cards.filter((card) => card.selectionState !== 'invalid');
        const n = sel.length;
        if (n === 0) return { first: [] as ICardData[], second: [] as ICardData[] };
        if (n === 7) {
            return { first: sel.slice(0, 4), second: sel.slice(4, 7) };
        }
        if (n <= 4) {
            return { first: sel, second: [] as ICardData[] };
        }
        const splitAt = Math.ceil(n / 2);
        return { first: sel.slice(0, splitAt), second: sel.slice(splitAt) };
    }, [data.cards]);

    return (
        <div className="flex h-full min-h-0 w-full flex-1 flex-col text-white">
            <header className="relative shrink-0 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-center md:pb-6">
                <h2 className="text-4xl font-semibold tracking-tight drop-shadow-lg sm:text-5xl md:text-6xl lg:text-7xl px-12 md:px-20">
                    {data.title}
                </h2>
                {!!timeRemaining && (
                    <PlayerTimerBadge
                        timeRemaining={timeRemaining}
                        timeRemainingStatus={timeRemainingStatus}
                        className="absolute right-4 top-1/2 -translate-y-1/2 md:right-8"
                    />
                )}
            </header>

            {data.description && (
                <p className="mx-auto max-w-2xl px-6 text-center text-base leading-relaxed text-white/85 md:text-lg">
                    {data.description}
                </p>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex min-h-full flex-col items-center justify-center gap-8 py-6 xl:gap-10">
                    <div className="hidden w-full max-w-[min(96rem,100%)] xl:flex xl:justify-center xl:px-4">
                        <MulliganFanRow
                            cards={selectableCards}
                            clickDisabled={clickDisabled}
                            perCardButtons={data.perCardButtons}
                            onCardClick={handleCardClick}
                            renderButtons={renderButtons}
                        />
                    </div>

                    <div className="flex w-full max-w-[min(96rem,100%)] flex-col items-center gap-10 px-2 xl:hidden">
                        <MulliganFanRow
                            cards={mulliganRowSplit.first}
                            clickDisabled={clickDisabled}
                            perCardButtons={data.perCardButtons}
                            onCardClick={handleCardClick}
                            renderButtons={renderButtons}
                        />
                        {mulliganRowSplit.second.length > 0 && (
                            <MulliganFanRow
                                cards={mulliganRowSplit.second}
                                clickDisabled={clickDisabled}
                                perCardButtons={data.perCardButtons}
                                onCardClick={handleCardClick}
                                renderButtons={renderButtons}
                            />
                        )}
                    </div>

                    {invalidCards.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-3 opacity-50">
                            {invalidCards.map((card) => (
                                <div key={card.uuid} className="w-24 shrink-0 sm:w-28">
                                    <GameCard
                                        disabled
                                        cardStyle={CardStyle.Prompt}
                                        card={{ ...card, selectable: false, selected: false }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <footer className="flex shrink-0 flex-wrap justify-center gap-3 border-t border-white/15 bg-black/25 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md supports-[backdrop-filter]:bg-black/20">
                {data.buttons.map((button, index) => (
                    <GamePromptButton
                        key={`${button.arg}:${index}`}
                        button={button}
                        sendGameMessage={sendGameMessage}
                        disabled={button.disabled}
                        className="w-auto"
                        size="lg"
                    />
                ))}
            </footer>
        </div>
    );
}

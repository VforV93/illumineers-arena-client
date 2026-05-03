import { usePopup } from '@/app/_contexts/Popup.context';
import { useMemo, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import GameCard from '../../Cards/GameCard';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { PilePopup, PopupButton } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import FormattedText from '../../FormattedText';
import { ICardData } from '../../Cards/CardTypes';

interface ButtonProps {
    data: PilePopup;
}

/** Pile uuids are `${playerId}-discard` or `${playerId}-inkwell`; re-read from game state so the list updates after e.g. Ink from this panel. */
function getLivePileCardsIfApplicable(data: PilePopup, gameState: { players?: Record<string, { cardPiles?: Record<string, ICardData[]> }> } | null | undefined): ICardData[] {
    if (!gameState?.players) return data.cards;
    const { uuid } = data;
    if (uuid.endsWith('-discard')) {
        const playerId = uuid.slice(0, -'-discard'.length);
        const pile = gameState.players[playerId]?.cardPiles?.discard;
        if (Array.isArray(pile)) return pile;
    } else if (uuid.endsWith('-inkwell')) {
        const playerId = uuid.slice(0, -'-inkwell'.length);
        const pile = gameState.players[playerId]?.cardPiles?.inkwell;
        if (Array.isArray(pile)) return pile;
    }
    return data.cards;
}

export const PilePopupModal = ({ data }: ButtonProps) => {
    const { closePopup } = usePopup();
    const { sendGameMessage, gameState } = useGame();
    const [isMinimized, setIsMinimized] = useState(false);

    const displayCards = useMemo(
        () => getLivePileCardsIfApplicable(data, gameState),
        [data, gameState],
    );

    const handleMinimize = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    return (
        <div className="flex flex-col w-full min-w-0 max-h-[80dvh]">
            <header className="relative flex w-full shrink-0 items-center justify-center bg-card pb-2">
            <div className="h-0" />
               <h2 className="text-xl font-medium text-center text-foreground min-w-0 truncate px-3 sm:text-lg">
            {data.title}
                </h2>
                <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center pr-1">
                    <button
                        type="button"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                        aria-label={isMinimized ? 'Expand' : 'Minimize'}
                        onClick={handleMinimize}
                    >
                        {isMinimized ? <BiPlus size={22} /> : <BiMinus size={22} />}
                    </button>
                </div>
            </header>

            {!isMinimized && (
                <>
                    <div className="flex-1 min-h-0 overflow-y-auto pt-2 space-y-2">
                        {data.subtitle && (
                            <p className="text-base leading-relaxed text-muted-foreground break-words sm:text-sm">
                                <FormattedText text={data.subtitle} />
                            </p>
                        )}

                        <div className="flex flex-row flex-wrap gap-3 w-full py-2 justify-center">
                            {displayCards.map((card, index) => (
                                <div
                                    key={`${card.uuid}-${index}`}
                                    className="flex flex-col items-center gap-2 w-[9rem] shrink-0 sm:w-[8rem]"
                                >
                                    <GameCard
                                        card={card}
                                        cardback={data.cardback}
                                        preservePopupsOnClick={Boolean(data.isPlayableInside)}
                                    />
                                </div>
                            ))}
                        </div>

                        {displayCards.length === 0 && (
                            <p className="text-base text-muted-foreground text-center py-4 sm:text-sm">
                                No cards to display
                            </p>
                        )}
                    </div>

                    <footer className="flex flex-wrap gap-2 justify-center pt-2 shrink-0">
                        {data.buttons !== null ? (
                            data.buttons.map((button: PopupButton, index: number) => (
                                <AppButton
                                    key={`${button.uuid}:${index}`}
                                    variant={button.selected ? 'secondary' : 'primary'}
                                    disabled={button.disabled}
                                    onClick={() => {
                                        sendGameMessage([button.command, button.arg, button.uuid]);
                                    }}
                                >
                                    {button.text}
                                </AppButton>
                            ))
                        ) : (
                            <AppButton variant="secondary" onClick={() => closePopup(data.uuid)}>
                                Close
                            </AppButton>
                        )}
                    </footer>
                </>
            )}
        </div>
    );
};

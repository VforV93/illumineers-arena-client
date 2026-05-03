import { useGame } from '@/app/_contexts/Game.context';
import { useUser } from '@/app/_contexts/User.context';
import { MouseEvent, useMemo, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { BagPopup } from '../Popup.types';
import FormattedText from '../../FormattedText';
import GameCard from '../../Cards/GameCard';
import { CardStyle, ICardData } from '../../Cards/CardTypes';

interface ButtonProps {
    data: BagPopup;
}

function findCardInPlayerPiles(
    cardPiles: Record<string, ICardData[]>,
    cardUuid: string
): ICardData | undefined {
    if (!cardPiles) return undefined;
    for (const pile of Object.values(cardPiles)) {
        const card = pile?.find((c) => c.uuid === cardUuid);
        if (card) return card;
    }
    return undefined;
}

export const BagPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const { user } = useUser();
    const [isMinimized, setIsMinimized] = useState(false);
    const cardback = user?.preferences?.cardback ?? '1';

    const buttonsWithCards = useMemo(() => {
        if (!gameState?.players?.[connectedPlayer]?.cardPiles) return [];
        const piles = gameState.players[connectedPlayer].cardPiles;
        return data.buttons.map((button) => {
            const card =
                button.gameObject != null
                    ? findCardInPlayerPiles(piles, button.gameObject)
                    : undefined;
            return { button, card };
        });
    }, [gameState, connectedPlayer, data.buttons]);

    const handleMinimize = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-xl font-medium text-center text-foreground flex-1 min-w-0 truncate pr-10 sm:text-lg">
                    <FormattedText text={data.title} />
                </h2>
                <button
                    type="button"
                    className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                    aria-label={isMinimized ? 'Expand' : 'Minimize'}
                    onClick={handleMinimize}
                >
                    {isMinimized ? <BiPlus size={22} /> : <BiMinus size={22} />}
                </button>
            </header>

            {!isMinimized && (
                <>
                    {data.description && (
                        <p className="text-base leading-relaxed text-muted-foreground break-words sm:text-sm">
                            <FormattedText text={data.description} />
                        </p>
                    )}
                    <div className="flex flex-col gap-4 mt-4 w-full max-h-[min(360px,55dvh)] overflow-y-auto">
                        {buttonsWithCards.map(({ button, card }, index) => (
                            <div
                                key={`${button.uuid}:${index}`}
                                className="flex flex-wrap items-center gap-3 w-full rounded-lg border border-border bg-[#efd28c] p-2 pr-3 text-black sm:flex-nowrap sm:gap-4 sm:p-1"
                            >
                                <div className="shrink-0 w-[120px] aspect-[367/376] sm:w-[112px]">
                                    {card ? (
                                        <GameCard
                                            card={card}
                                            cardStyle={CardStyle.InPlay}
                                            cardback={cardback}
                                        />
                                    ) : (
                                        <div className="w-full h-full rounded bg-muted flex items-center justify-center">
                                            <span className="text-xs text-black">—</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-[8rem] text-left text-base text-black break-words sm:min-w-0 sm:text-sm">
                                    <FormattedText text={button.text} />
                                </div>
                                <AppButton
                                    className="w-full shrink-0 basis-full sm:w-auto sm:basis-auto"
                                    variant={'secondary'}
                                    disabled={button.disabled}
                                    onClick={() => {
                                        sendGameMessage([button.command, button.arg, button.uuid]);
                                    }}
                                >
                                    Resolve
                                </AppButton>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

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
                <h2 className="text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate pr-8">
                    <FormattedText text={data.title} />
                </h2>
                <button
                    type="button"
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground"
                    aria-label={isMinimized ? 'Expand' : 'Minimize'}
                    onClick={handleMinimize}
                >
                    {isMinimized ? <BiPlus size={20} /> : <BiMinus size={20} />}
                </button>
            </header>

            {!isMinimized && (
                <>
                    {data.description && (
                        <p className="text-sm text-muted-foreground break-words">
                            <FormattedText text={data.description} />
                        </p>
                    )}
                    <div className="flex flex-col gap-4 mt-4 w-full max-h-[min(320px,50vh)] overflow-y-auto">
                        {buttonsWithCards.map(({ button, card }, index) => (
                            <div
                                key={`${button.uuid}:${index}`}
                                className="flex items-center gap-4 w-full rounded-lg border border-border bg-[#efd28c] p-1 pr-3 text-black"
                            >
                                <div className="shrink-0 w-[112px] aspect-[367/376]">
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
                                <div className="flex-1 min-w-0 text-left text-sm text-black break-words">
                                    <FormattedText text={button.text} />
                                </div>
                                <AppButton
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

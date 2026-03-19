import { useGame } from '@/app/_contexts/Game.context';
import { useUser } from '@/app/_contexts/User.context';
import { MouseEvent, useMemo, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { AppButtonPrompt } from '@/app/_components/ui/AppButton/AppButton';
import { ChooseModalPopup as ChooseModalPopupType, PopupButton } from '../Popup.types';
import FormattedText from '../../FormattedText';
import GameCard from '../../Cards/GameCard';
import { CardStyle, ICardData } from '../../Cards/CardTypes';

interface ChooseModalPopupModalProps {
    data: ChooseModalPopupType;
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

export const ChooseModalPopupModal = ({ data }: ChooseModalPopupModalProps) => {
    const { sendGameMessage, gameState, connectedPlayer, getOpponent } = useGame();
    const { user } = useUser();
    const [isMinimized, setIsMinimized] = useState(false);
    const cardback = user?.preferences?.cardback ?? '1';

    const card = useMemo(() => {
        const opponent = getOpponent(connectedPlayer);
        if (!data.gameObject || !gameState?.players) return undefined;

        const playerIdsToSearch = [connectedPlayer, opponent].filter(Boolean);
        for (const playerId of playerIdsToSearch) {
            const card = findCardInPlayerPiles(gameState.players?.[playerId]?.cardPiles, data.gameObject);
            if (card) {
                return card;
            }
        }

        return undefined;
    }, [gameState, connectedPlayer, data.gameObject, getOpponent]);

    const handleMinimize = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-lg font-medium text-center text-foreground flex-1 min-w-0 pr-8 whitespace-normal break-words">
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
                <div className="flex gap-4 w-full min-w-0">
                    {card && (
                        <div className={`shrink-0 ${card.type === 'location' ? 'w-[180px] aspect-[748/376]' : 'w-[112px] aspect-[367/376]'}`}>
                            <GameCard
                                card={card}
                                cardStyle={CardStyle.InPlay}
                                cardback={cardback}
                            />
                        </div>
                    )}
                    <div className="flex-1 min-w-0 flex flex-col gap-3 justify-center">
                        {/* {data.description && (
                            <p className="text-sm text-muted-foreground break-words">
                                <FormattedText text={data.description} />
                            </p>
                        )} */}
                        <div className="flex flex-col gap-2">
                            {data.buttons.map((button: PopupButton, index: number) => (
                                <AppButtonPrompt
                                    key={`${button.uuid}:${index}`}
                                    variant={'secondary'}
                                    disabled={button.disabled}
                                    className="w-full min-w-0 text-left whitespace-normal break-words py-2 h-auto"
                                    onClick={() => {
                                        sendGameMessage([button.command, button.arg, button.uuid]);
                                    }}
                                >
                                    <FormattedText text={button.text} />
                                </AppButtonPrompt>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

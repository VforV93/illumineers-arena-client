import { useGame } from '@/app/_contexts/Game.context';
import { useUser } from '@/app/_contexts/User.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { MouseEvent, useMemo } from 'react';
import { BiMinus } from 'react-icons/bi';
import { AppButtonPrompt } from '@/app/_components/ui/AppButton/AppButton';
import { ChooseModalPopup as ChooseModalPopupType, PopupButton } from '../Popup.types';
import FormattedText from '../../FormattedText';
import GameCard from '../../Cards/GameCard';
import { CardStyle, ICardData } from '../../Cards/CardTypes';
import { PlayerTimerBadge } from '@/app/_components/_sharedcomponents/PlayerTimer/PlayerTimerBadge';
import { DEFAULT_CARDBACK_STORAGE_KEY } from '@/app/_constants/defaultCardback';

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
    const { minimizedPopups, setPopupMinimized } = usePopup();
    const cardback = user?.preferences?.cardback ?? DEFAULT_CARDBACK_STORAGE_KEY;
    const playerState = gameState?.players?.[connectedPlayer];
    const timeRemaining = playerState?.timeRemaining as number | undefined;
    const timeRemainingStatus = playerState?.timeRemainingStatus as string | undefined;
    const showSetupTimer = gameState?.phase === 'setup' && timeRemaining !== undefined;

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
        setPopupMinimized(data.uuid, true);
    };

    if (minimizedPopups[data.uuid]) return null;

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2
                    className={`text-xl font-medium text-center text-foreground flex-1 min-w-0 whitespace-normal break-words sm:text-lg ${showSetupTimer ? 'px-10' : 'pr-10'}`}
                >
                    <FormattedText text={data.title} />
                </h2>
                {showSetupTimer ? (
                    <PlayerTimerBadge
                        timeRemaining={timeRemaining}
                        timeRemainingStatus={timeRemainingStatus}
                        className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                    />
                ) : (
                    <button
                        type="button"
                        className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                        aria-label="Minimize popup"
                        onClick={handleMinimize}
                    >
                        <BiMinus size={22} />
                    </button>
                )}
            </header>

            <div className="flex flex-col gap-4 w-full min-w-0 sm:flex-row sm:gap-4">
                    {card && (
                        <div
                            className={`shrink-0 mx-auto sm:mx-0 ${card.type === 'location' ? 'w-[min(100%,180px)] max-w-[200px] aspect-[748/376] sm:w-[180px] sm:max-w-none' : 'w-[120px] aspect-[367/376] sm:w-[112px]'}`}
                        >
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
                                    className="h-auto min-h-11 w-full min-w-0 whitespace-normal break-words py-3 text-left sm:min-h-0 sm:py-2"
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
        </div>
    );
};

import { MouseEvent, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { PerCardButton, SelectCardsPopup } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import { CardStyle } from '../../Cards/CardTypes';
import GameCard from '../../Cards/GameCard';
import { PlayerTimerBadge } from '@/app/_components/_sharedcomponents/PlayerTimer/PlayerTimerBadge';

interface ButtonProps {
    data: SelectCardsPopup;
}

export const SelectCardsPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const [isMinimized, setIsMinimized] = useState(false);

    const playerState = gameState?.players?.[connectedPlayer];
    const timeRemaining = playerState?.timeRemaining as number | undefined;
    const timeRemainingStatus = playerState?.timeRemainingStatus as string | undefined;

    const selectingCards =
        data.cards.some(
            (card) => card.selectionState === 'selectable' || card.selectionState === 'selected'
        ) &&
        !data.cards.every((card) => card.selectionState === 'viewOnly') &&
        !data.perCardButtons.length;

    const selectableCards = data.cards.filter((card) => card.selectionState !== 'invalid');
    const invalidCards = data.cards.filter((card) => card.selectionState === 'invalid');

    const clickDisabled = () => data.perCardButtons.length > 0;

    const handleCardClick = (cardUuid: string) => {
        if (!clickDisabled()) {
            sendGameMessage(['menuButton', cardUuid, data.uuid]);
        }
    };

    const handleMinimize = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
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

    if (isMinimized) {
        return (
            <div className="flex flex-col gap-4 w-full min-w-0">
                <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                    <h2 className="text-base sm:text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate px-8">
                        {data.title}
                    </h2>
                    <button
                        type="button"
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground"
                        aria-label="Expand"
                        onClick={handleMinimize}
                    >
                        <BiPlus size={20} />
                    </button>
                </header>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-base sm:text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate px-8">
                    {data.title}
                </h2>
                {data.title === 'Mulligan Step' && (
                    <PlayerTimerBadge
                        timeRemaining={timeRemaining}
                        timeRemainingStatus={timeRemainingStatus}
                        className="absolute right-8 top-1/2 -translate-y-1/2"
                    />
                )}
                <button
                    type="button"
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground"
                    aria-label="Minimize"
                    onClick={handleMinimize}
                >
                    <BiMinus size={20} />
                </button>
            </header>

            {data.description && (
                <p className="text-base sm:text-sm text-center text-muted-foreground break-words">
                    {data.description}
                </p>
            )}

            <div
                className="flex flex-row flex-wrap gap-3 w-full overflow-y-auto overflow-x-hidden py-2 justify-center max-h-[70vh] sm:max-h-[640px]"
            >
                {selectableCards.map((card) => (
                    <div
                        key={card.uuid}
                        className={`flex flex-col items-center gap-2 w-[7rem] shrink-0 ${card.selectionState === 'unselectable' ? 'opacity-75' : ''}`}
                    >
                        <GameCard
                            cardStyle={CardStyle.Prompt}
                            card={{
                                ...card,
                                selectable:
                                    card.selectionState === 'selectable' ||
                                    card.selectionState === 'selected',
                                selected: card.selectionState === 'selected',
                            }}
                            onClick={() => handleCardClick(card.uuid)}
                            disabled={clickDisabled()}
                        />
                        {card.displayText && (
                            <span className="text-xs text-center text-muted-foreground truncate w-full">
                                {card.displayText}
                            </span>
                        )}
                        {renderButtons(card.uuid, data.perCardButtons)}
                    </div>
                ))}
                {invalidCards.length > 0 && selectableCards.length > 0 && (
                    <div className="w-full flex items-center gap-2 px-1 mt-1">
                        <div className="flex-1 border-t border-muted" />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">Other cards in deck</span>
                        <div className="flex-1 border-t border-muted" />
                    </div>
                )}
                {invalidCards.map((card) => (
                    <div key={card.uuid} className="w-[7rem] shrink-0 opacity-50">
                        <GameCard
                            disabled
                            cardStyle={CardStyle.Prompt}
                            card={{ ...card, selectable: false, selected: false }}
                        />
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-center shrink-0">
                {data.buttons.map((button, index) => (
                    <AppButton
                        key={`${button.arg}:${index}`}
                        variant="primary"
                        disabled={button.disabled}
                        onClick={() => {
                            sendGameMessage([button.command, button.arg, data.uuid]);
                        }}
                    >
                        {button.text}
                    </AppButton>
                ))}
            </div>
        </div>
    );
};

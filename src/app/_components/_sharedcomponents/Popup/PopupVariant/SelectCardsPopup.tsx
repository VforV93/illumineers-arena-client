'use client';

import { MouseEvent, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { PerCardButton, SelectCardsPopup } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import { CardStyle } from '../../Cards/CardTypes';
import GameCard from '../../Cards/GameCard';
import { PlayerTimerBadge } from '@/app/_components/_sharedcomponents/PlayerTimer/PlayerTimerBadge';
import { GamePromptButton } from '@/app/_components/Gameboard/_shared/GamePromptButton';
import { MulliganSelectCardsPopupModal } from './MulliganSelectCardsPopup';
import { MULLIGAN_SELECT_POPUP_TITLE } from './mulliganSelectCards.constants';

interface ButtonProps {
    data: SelectCardsPopup;
}

export const SelectCardsPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const [isMinimized, setIsMinimized] = useState(false);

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

    const isMulliganStep = data.title === MULLIGAN_SELECT_POPUP_TITLE;

    if (isMinimized) {
        return (
            <div className="flex flex-col gap-4 w-full min-w-0">
                <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                    <h2 className="text-xl font-medium text-center text-foreground flex-1 min-w-0 truncate px-10 sm:text-lg">
                        {data.title}
                    </h2>
                    <button
                        type="button"
                        className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                        aria-label="Expand"
                        onClick={handleMinimize}
                    >
                        <BiPlus size={22} />
                    </button>
                </header>
            </div>
        );
    }

    if (isMulliganStep) {
        return <MulliganSelectCardsPopupModal data={data} />;
    }

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-xl font-medium text-center text-foreground flex-1 min-w-0 truncate px-10 sm:text-lg">
                    {data.title}
                </h2>
                {timeRemaining ?
                    <PlayerTimerBadge
                        timeRemaining={timeRemaining}
                        timeRemainingStatus={timeRemainingStatus}
                        className="absolute right-10 top-1/2 -translate-y-1/2 sm:right-8"
                    />
                :   <button
                        type="button"
                        className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                        aria-label="Minimize"
                        onClick={handleMinimize}
                    >
                        <BiMinus size={22} />
                    </button>
                }
            </header>

            {data.description && (
                <p className="text-center text-base leading-relaxed text-muted-foreground break-words sm:text-sm">
                    {data.description}
                </p>
            )}

            <div
                className="flex flex-row flex-wrap gap-3 w-full overflow-y-auto overflow-x-hidden py-2 justify-center max-h-[min(58dvh,32rem)] sm:max-h-[520px]"
            >
                {selectableCards.map((card) => (
                    <div
                        key={card.uuid}
                        className={`flex flex-col items-center gap-2 w-[8rem] shrink-0 sm:w-[7rem] ${card.selectionState === 'unselectable' ? 'opacity-75' : ''}`}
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
                            <span className="text-sm text-center text-muted-foreground truncate w-full sm:text-xs">
                                {card.displayText}
                            </span>
                        )}
                        {renderButtons(card.uuid, data.perCardButtons)}
                    </div>
                ))}
                {invalidCards.map((card) => (
                    <div key={card.uuid} className="w-[8rem] shrink-0 opacity-50 sm:w-[7rem]">
                        <GameCard
                            disabled
                            cardStyle={CardStyle.Prompt}
                            card={{ ...card, selectable: false, selected: false }}
                        />
                    </div>
                ))}
            </div>

            <footer className="flex flex-wrap gap-2 justify-center shrink-0 pt-1">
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
};

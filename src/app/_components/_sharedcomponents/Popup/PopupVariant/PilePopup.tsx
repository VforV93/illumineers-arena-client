import { usePopup } from '@/app/_contexts/Popup.context';
import { useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import GameCard from '../../Cards/GameCard';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { PilePopup, PopupButton } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import FormattedText from '../../FormattedText';

interface ButtonProps {
    data: PilePopup;
}

export const PilePopupModal = ({ data }: ButtonProps) => {
    const { closePopup } = usePopup();
    const { sendGameMessage } = useGame();
    const [isMinimized, setIsMinimized] = useState(false);

    const handleMinimize = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="sticky top-0 z-10 flex items-center justify-center gap-2 relative w-full shrink-0 bg-card pb-2">
                <h2 className="text-base sm:text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate pr-12">
                    {data.title}
                </h2>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1 pr-1">
                    <button
                        type="button"
                        className="p-1 rounded text-muted-foreground hover:text-foreground"
                        aria-label={isMinimized ? 'Expand' : 'Minimize'}
                        onClick={handleMinimize}
                    >
                        {isMinimized ? <BiPlus size={20} /> : <BiMinus size={20} />}
                    </button>
                </div>
            </header>

            {!isMinimized && (
                <>
                    {data.subtitle && (
                        <p className="text-sm text-muted-foreground break-words">
                            <FormattedText text={data.subtitle} />
                        </p>
                    )}

                    <div className="flex flex-row flex-wrap gap-3 w-full py-2 justify-center">
                        {data.cards.map((card, index) => (
                            <div
                                key={`${card.uuid}-${index}`}
                                className="flex flex-col items-center gap-2 w-[8rem] shrink-0"
                            >
                                <GameCard
                                    card={card}
                                    cardback={data.cardback}
                                    preservePopupsOnClick={Boolean(data.isPlayableInside)}
                                />
                            </div>
                        ))}
                    </div>

                    {data.cards.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                            No cards to display
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2 justify-center pt-2">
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
                    </div>
                </>
            )}
        </div>
    );
};

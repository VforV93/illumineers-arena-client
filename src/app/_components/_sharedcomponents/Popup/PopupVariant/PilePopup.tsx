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
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate pr-8">
                    {data.title}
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

            {!isMinimized && data.subtitle && (
                <p className="text-sm text-muted-foreground break-words">
                    <FormattedText text={data.subtitle} />
                </p>
            )}

            {!isMinimized && (
                <>
                    <div
                        className="grid gap-2 w-full overflow-y-auto overflow-x-hidden"
                        style={{
                            gridTemplateColumns: 'repeat(auto-fill, minmax(4rem, 1fr))',
                            maxHeight: 'min(60vh, 400px)',
                        }}
                    >
                        {data.cards.map((card, index) => (
                            <div key={`${card.uuid}-${index}`} className="min-w-0">
                                <GameCard
                                    card={card}
                                    cardback={data.cardback}
                                    preservePopupsOnClick={Boolean(data.isPlayableInside)}
                                />
                            </div>
                        ))}
                    </div>

                    {data.cards.length === 0 && (
                        <p className="text-sm text-muted-foreground">No cards to display</p>
                    )}

                    <div className="flex flex-wrap gap-2 justify-center shrink-0 pt-2">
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

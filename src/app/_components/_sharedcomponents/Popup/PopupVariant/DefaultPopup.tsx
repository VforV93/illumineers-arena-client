import { useGame } from '@/app/_contexts/Game.context';
import { MouseEvent, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { DefaultPopup, PopupButton } from '../Popup.types';
import FormattedText from '../../FormattedText';

interface ButtonProps {
    data: DefaultPopup;
}

export const DefaultPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const [isMinimized, setIsMinimized] = useState(false);

    const triggerWindow = gameState?.players[connectedPlayer]?.promptState?.promptType === 'triggerWindow';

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
                <>
                    {data.description && (
                        <p className="text-sm text-muted-foreground break-words">
                            <FormattedText text={data.description} />
                        </p>
                    )}
                    <div
                        className={triggerWindow
                            ? 'flex flex-col gap-2'
                            : 'flex flex-wrap gap-2 justify-center'}
                    >
                        {data.buttons.map((button: PopupButton, index: number) => (
                            <AppButton
                                key={`${button.uuid}:${index}`}
                                variant={button.selected ? 'secondary' : 'primary'}
                                disabled={button.disabled}
                                onClick={() => {
                                    sendGameMessage([button.command, button.arg, button.uuid]);
                                }}
                            >
                                <FormattedText text={button.text} />
                            </AppButton>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

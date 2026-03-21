import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { MouseEvent, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { DropdownPopup } from '../Popup.types';

interface ButtonProps {
    data: DropdownPopup;
}

export const DropdownPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage } = useGame();
    const { closePopup } = usePopup();
    const [isMinimized, setIsMinimized] = useState(false);
    const [selectedOption, setSelectedOption] = useState('');

    const handleDone = () => {
        sendGameMessage(['menuButton', selectedOption, data.uuid]);
        closePopup(data.uuid);
    };

    const handleMinimize = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    const options = data.options.map((opt) => ({ value: opt, label: opt }));

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-xl font-medium text-center text-foreground flex-1 min-w-0 truncate pr-10 sm:text-lg">
                    {data.title}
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
                            {data.description}
                        </p>
                    )}

                    <div className="w-full max-w-full sm:max-w-xs">
                        <AppSelect
                            value={selectedOption}
                            onValueChange={setSelectedOption}
                            placeholder="Select..."
                            options={options}
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center">
                        <AppButton
                            variant="primary"
                            onClick={handleDone}
                            disabled={!selectedOption}
                        >
                            Done
                        </AppButton>
                    </div>
                </>
            )}
        </div>
    );
};

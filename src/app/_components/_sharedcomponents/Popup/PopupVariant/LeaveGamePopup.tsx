import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

interface LeaveGamePopupProps {
    uuid: string;
}

export const LeaveGamePopupModule = ({ uuid }: LeaveGamePopupProps) => {
    const { sendMessage, gameState } = useGame();
    const { closePopup } = usePopup();
    const router = useRouter();
    const hasWinner = !!gameState?.winners?.length;

    const handleConfirm = () => {
        sendMessage('manualDisconnect');
        closePopup(uuid);
        router.push('/');
    };

    const handleCancel = () => {
        closePopup(uuid);
    };

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <h2 className="text-lg font-medium text-center text-foreground">Leave Game</h2>
            <p className="text-sm text-muted-foreground text-center">
                {hasWinner
                    ? 'Leave the game and return to homescreen?'
                    : 'Leaving the game will concede.'}
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
                <AppButton variant="secondary" onClick={handleCancel}>
                    Cancel
                </AppButton>
                <AppButton variant="danger" onClick={handleConfirm}>
                    Leave game
                </AppButton>
            </div>
        </div>
    );
};

'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/app/_contexts/User.context';
import {
    useChangeUsernameMutation,
    useWelcomeMessageMutation,
} from '@/app/_hooks/queries';
import { validateDiscordUsername } from '@/app/_validators/UsernameValidation/UserValidation';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput/AppInput';

interface WelcomePopupProps {
    open: boolean;
    onClose: () => void;
}

const WelcomePopup: React.FC<WelcomePopupProps> = ({ open, onClose }) => {
    const { user, updateUsername, updateWelcomeMessage } = useUser();
    const { mutateAsync: changeUsername } = useChangeUsernameMutation();
    const { mutateAsync: toggleWelcomeMessage } = useWelcomeMessageMutation();

    const [username, setUsername] = useState<string>('');
    const [userErrorSummary, setUserErrorSummary] = useState<string | null>(null);
    const [canSubmitUsername, setCanSubmitUsername] = useState(false);

    const handleClose = async () => {
        await toggleWelcomeMessage();
        updateWelcomeMessage();
        onClose();
    };

    useEffect(() => {
        if (open) {
            const initialUsername = user?.username || '';
            const validationError = validateDiscordUsername(initialUsername);
            setUserErrorSummary(validationError);
            setCanSubmitUsername(
                validationError === null && initialUsername.trim() !== ''
            );
        } else {
            setUsername('');
            setUserErrorSummary(null);
            setCanSubmitUsername(false);
        }
    }, [open, user?.username]);

    const handleSkip = async () => {
        await handleClose();
    };

    const handleSetUsername = async () => {
        const validationError = validateDiscordUsername(username);

        if (validationError) {
            setUserErrorSummary(validationError);
            setCanSubmitUsername(false);
            return;
        }

        setUserErrorSummary(null);

        try {
            const newUsernameFromServer = await changeUsername({
                username: username.trim(),
            });
            updateUsername(newUsernameFromServer);
            await handleClose();
        } catch (error) {
            console.log(error);
            if (error instanceof Error) {
                setUserErrorSummary(error.message);
            } else {
                setUserErrorSummary(
                    'An unexpected error occurred while changing username.'
                );
            }
            setCanSubmitUsername(false);
        }
    };

    const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newUsername = e.target.value;
        setUsername(newUsername);

        const validationError = validateDiscordUsername(newUsername);
        setUserErrorSummary(validationError);
        setCanSubmitUsername(
            validationError === null && newUsername.trim() !== ''
        );
    };

    return (
        <AppDialog
            open={open}
            // Keep the dialog non-dismissable via backdrop / ESC;
            // closing is controlled via the explicit actions.
            onOpenChange={() => {}}
            title={`Welcome to ${TITLE_LOWER}!`}
            description="Before you start playing, we recommend setting a username that other players will see during games."
            footer={
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <AppButton
                        type="button"
                        variant="secondary"
                        onClick={handleSkip}
                    >
                        Skip for now
                    </AppButton>
                    <AppButton
                        type="button"
                        onClick={handleSetUsername}
                        disabled={!canSubmitUsername}
                    >
                        Set username
                    </AppButton>
                </div>
            }
        >
            <div className="space-y-4 pt-2">
                <AppInput
                    label="Username"
                    placeholder={user?.username || 'Enter your username'}
                    value={username}
                    onChange={handleUsernameChange}
                    errorMessage={userErrorSummary ?? undefined}
                />
                <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>
                        You can change your username{' '}
                        <span className="font-semibold">freely for 1 week</span>.
                        After that, changes are allowed every{' '}
                        <span className="font-semibold">month</span>.
                    </li>
                    <li>
                        Usernames must be respectful, non-offensive, and free of
                        impersonation, hate speech, slurs, or inappropriate
                        content.
                    </li>
                    <li>
                        You can also change your username later in the{' '}
                        <span className="font-semibold">Preferences</span> tab.
                    </li>
                </ul>
            </div>
        </AppDialog>
    );
};

export default WelcomePopup;
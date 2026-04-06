'use client';

import React, { useEffect, useState } from 'react';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppTextarea } from '@/app/_components/ui/AppTextarea';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { DISCORD_LINK, BUG_REPORT_LINK } from '@/app/_utils/commonStrings';
import { Loader2 } from 'lucide-react';

interface BugReportDialogProps {
    open: boolean;
    onClose: () => void;
}

const BugReportDialog: React.FC<BugReportDialogProps> = ({ open, onClose }) => {
    const {
        sendLobbyMessage,
        lobbyState,
        connectedPlayer,
        bugReportState,
        isSpectator,
    } = useGame();
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(bugReportState?.success);
    const [loading, setLoading] = useState(false);
    const [screenResolution, setScreenResolution] = useState<{
        width: number;
        height: number;
    } | null>(null);
    const [viewport, setViewport] = useState<{
        width: number;
        height: number;
    } | null>(null);
    const connectedUser = lobbyState
        ? lobbyState.users.find(
              (u: ILobbyUserProps) => u.id === connectedPlayer
          )
        : null;

    const MAX_DESCRIPTION_LENGTH = 1000;

    useEffect(() => {
        setScreenResolution({
            width: window.screen.width,
            height: window.screen.height,
        });
        const updateViewportSize = () => {
            setViewport({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };
        updateViewportSize();
        window.addEventListener('resize', updateViewportSize);
        return () => window.removeEventListener('resize', updateViewportSize);
    }, []);

    useEffect(() => {
        setSuccess(bugReportState?.success);
        if (bugReportState?.success !== undefined) {
            setLoading(false);
        }
        if (!success) {
            setError(bugReportState?.message ?? '');
        }
    }, [bugReportState?.id, bugReportState?.success]);

    const handleDescriptionChange = (
        e: React.ChangeEvent<HTMLTextAreaElement>
    ) => {
        const value = e.target.value;
        setDescription(value);
        if (error) setError('');
    };

    const handleSubmit = async () => {
        if (!description.trim()) {
            setError('Please provide a description of the bug');
            return;
        }
        if (description.length > MAX_DESCRIPTION_LENGTH) {
            setError(
                `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`
            );
            return;
        }
        setError('');
        setLoading(true);
        try {
            const bugReportMessage = {
                description,
                screenResolution,
                viewport,
            };
            sendLobbyMessage(['reportBug', bugReportMessage]);
        } catch (err) {
            setLoading(false);
            setError('An error occurred while submitting the bug report');
            console.error('Error submitting bug report:', err);
        }
    };

    const handleClose = () => {
        onClose();
        setTimeout(() => {
            setDescription('');
            setError('');
            setSuccess(undefined);
            setLoading(false);
        }, 300);
    };

    const showSingleOk =
        success || (connectedUser?.reportedBugs ?? 0) >= 3 || isSpectator;

    const infoMessage = (
        <div
            className="my-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground"
            role="status"
        >
            Bug reporting is disabled for spectators, feel free to report at our{' '}
            <a
                href={DISCORD_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
            >
                discord channel
            </a>
        </div>
    );

    const successMessage = (
        <div
            className="my-2 rounded-md border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-700 dark:text-green-400"
            role="status"
        >
            Bug report submitted successfully. Thank you for helping improve the
            game!
        </div>
    );

    const maxReportsMessage = (
        <div
            className="my-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground"
            role="status"
        >
            You&apos;ve sent the maximum number of bug reports for this game
            session. Please report any additional bugs to our{' '}
            <a
                href={BUG_REPORT_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
            >
                discord channel
            </a>
        </div>
    );

    const formContent = (
        <>
            <p className="mb-4 text-sm text-muted-foreground">
                Please describe the bug you encountered. This will automatically
                include the current game state.
            </p>
            <AppTextarea
                label="Bug Description"
                rows={5}
                value={description}
                onChange={handleDescriptionChange}
                errorMessage={
                    error
                        ? `${error} Please contact us via our Discord channel if this issue persists.`
                        : description.length > MAX_DESCRIPTION_LENGTH
                          ? `${description.length}/${MAX_DESCRIPTION_LENGTH} (exceeded limit)`
                          : undefined
                }
                helperText={
                    !error && description.length <= MAX_DESCRIPTION_LENGTH
                        ? `${description.length}/${MAX_DESCRIPTION_LENGTH} characters`
                        : undefined
                }
                className="mb-4"
            />
        </>
    );

    return (
        <AppDialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) handleClose();
            }}
            title="Report a Bug"
            zIndex={2001}
            footer={
                showSingleOk ? (
                    <AppButton onClick={handleClose}>Ok</AppButton>
                ) : (
                    <>
                        <AppButton
                            variant="secondary"
                            onClick={handleClose}
                        >
                            Cancel
                        </AppButton>
                        <AppButton
                            onClick={handleSubmit}
                            disabled={
                                !description.trim() ||
                                description.length > MAX_DESCRIPTION_LENGTH ||
                                !!success ||
                                loading
                            }
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                'Submit Report'
                            )}
                        </AppButton>
                    </>
                )
            }
            className="max-w-[500px] w-full"
        >
            {isSpectator
                ? infoMessage
                : success
                  ? successMessage
                  : (connectedUser?.reportedBugs ?? 0) >= 3
                    ? maxReportsMessage
                    : formContent}
        </AppDialog>
    );
};

export default BugReportDialog;

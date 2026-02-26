import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Alert,
    styled,
    Link,
    CircularProgress,
    Box
} from '@mui/material';
import { AppTextarea } from '@/app/_components/ui/AppTextarea';
import { useGame } from '@/app/_contexts/Game.context';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { DISCORD_LINK, BUG_REPORT_LINK } from '@/app/_utils/commonStrings';

interface BugReportDialogProps {
    open: boolean;
    onClose: () => void;
}

const StyledDialog = styled(Dialog)(() => ({
    '& .MuiDialog-paper': {
        backgroundColor: '#1A2331', // Dark blue-black background
        color: 'white',
        borderRadius: '12px',
        border: '1px solid rgba(79, 171, 210, 0.3)', // Subtle blue border
        boxShadow: '0 0 15px rgba(79, 171, 210, 0.2)', // Blue glow effect
        overflow: 'hidden',
        maxWidth: '500px',
        width: '100%'
    },
    '& .MuiBackdrop-root': {
        backgroundColor: 'rgba(0, 0, 0, 0.7)' // Darker backdrop
    }
}));

const StyledDialogTitle = styled(DialogTitle)(() => ({
    fontSize: '1.5rem',
    fontWeight: 500,
    borderBottom: '1px solid rgba(79, 171, 210, 0.2)',
    padding: '20px 24px',
    color: 'white'
}));

const StyledDialogContent = styled(DialogContent)(() => ({
    padding: '24px',
    color: 'rgba(255, 255, 255, 0.9)'
}));

const StyledDialogActions = styled(DialogActions)(() => ({
    padding: '16px 24px',
    borderTop: '1px solid rgba(79, 171, 210, 0.2)',
    justifyContent: 'center'
}));

const StyledInfoAlert = styled(Alert)(() => ({
    backgroundColor: 'rgba(255, 214, 0, 0.2)',  // Light yellow background
    color: '#ffd54f',                          // Yellow text
    border: '1px solid rgba(255, 214, 0, 0.3)', // Yellow border
    '& .MuiAlert-icon': {
        color: '#ffd54f'                       // Yellow icon
    }
}));

const StyledSuccessAlert = styled(Alert)(() => ({
    backgroundColor: 'rgba(46, 125, 50, 0.2)',
    color: '#81c784',
    border: '1px solid rgba(46, 125, 50, 0.3)',
    '& .MuiAlert-icon': {
        color: '#81c784'
    }
}));

const BugReportDialog: React.FC<BugReportDialogProps> = ({ open, onClose }) => {
    const { sendLobbyMessage, lobbyState, connectedPlayer, bugReportState, isSpectator } = useGame();
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(bugReportState?.success);
    const [loading, setLoading] = useState(false);
    const [screenResolution, setScreenResolution] = useState<{ width: number; height: number } | null>(null);
    const [viewport, setViewport] = useState<{ width: number; height: number } | null>(null);
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;

    const MAX_DESCRIPTION_LENGTH = 1000;

    // Capture both physical screen resolution and browser viewport dimensions
    useEffect(() => {
        // Set physical screen resolution (monitor dimensions)
        setScreenResolution({
            width: window.screen.width,
            height: window.screen.height
        });
        
        const updateViewportSize = () => {
            // Set browser viewport dimensions
            setViewport({
                width: window.innerWidth,
                height: window.innerHeight
            });
        };
        
        // Set initial viewport size
        updateViewportSize();
        
        // Update viewport on window resize
        window.addEventListener('resize', updateViewportSize);
        
        // Clean up event listener on component unmount
        return () => window.removeEventListener('resize', updateViewportSize);
    }, []);

    // Clear form error if server error changes
    useEffect(() => {
        setSuccess(bugReportState?.success);
        if (bugReportState?.success !== undefined) {
            setLoading(false); // Stop loading when we get a response
        }
        if (!success) {
            setError(bugReportState?.message);
        }
    }, [bugReportState?.id, bugReportState?.success]);

    const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setDescription(value);

        // Clear any previous error message
        if (error) setError('');
    };

    const handleSubmit = async () => {
        // Validate the description
        if (!description.trim()) {
            setError('Please provide a description of the bug');
            return;
        }

        if (description.length > MAX_DESCRIPTION_LENGTH) {
            setError(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`);
            return;
        }
        setError('');
        setLoading(true);

        try {
            // Format bug report as JSON with description, screen resolution, and viewport
            const bugReportMessage = {
                description,
                screenResolution,
                viewport
            };
            
            // Send the bug report to the server
            sendLobbyMessage(['reportBug', bugReportMessage]);
        } catch (err) {
            setLoading(false);
            setError('An error occurred while submitting the bug report');
            console.error('Error submitting bug report:', err);
        }
    };

    const handleClose = () => {
        onClose();
        // Reset the form
        setTimeout(() => {
            setDescription('');
            setError('');
            setSuccess('');
            setLoading(false);
        }, 300);
    };
    return (
        <StyledDialog open={open} onClose={handleClose}>
            <StyledDialogTitle>Report a Bug</StyledDialogTitle>
            <StyledDialogContent>
                {isSpectator ? (
                    <StyledInfoAlert severity="info" sx={{ my: 1 }}>
                        Bug reporting is disabled for spectators, feel free to report at our <Link
                            href={DISCORD_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ color: 'inherit', textDecoration: 'underline' }}
                        >
                            discord channel
                        </Link>
                    </StyledInfoAlert>
                ): success ? (
                    <StyledSuccessAlert severity="success" sx={{ my: 1 }}>
                        Bug report submitted successfully. Thank you for helping improve the game!
                    </StyledSuccessAlert>
                ) : connectedUser?.reportedBugs >= 3 ? (
                    <StyledInfoAlert severity="info" sx={{ my: 1 }}>
                        You&#39;ve sent the maximum number of bug reports for this game session.
                        Please report any additional bugs to our <Link
                            href={BUG_REPORT_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ color: 'inherit', textDecoration: 'underline' }}
                        >
                            discord channel
                        </Link>
                    </StyledInfoAlert>
                ) : (
                    <>
                        <Typography variant="body2" sx={{ mb: 2, color: 'rgba(255, 255, 255, 0.7)' }}>
                            Please describe the bug you encountered. This will automatically include the current game state.
                        </Typography>
                        <AppTextarea
                            label="Bug Description"
                            rows={5}
                            value={description}
                            onChange={(e) => handleDescriptionChange(e)}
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
                )}
            </StyledDialogContent>
            <StyledDialogActions>
                {(success || connectedUser?.reportedBugs >= 3 || isSpectator) ? (
                    <PreferenceButton
                        buttonFnc={handleClose}
                        variant="standard"
                        text={'Ok'}
                    />
                ):(
                    <>
                        <PreferenceButton
                            buttonFnc={handleClose}
                            variant="concede"
                            text={'Cancel'}
                        />
                        <PreferenceButton
                            buttonFnc={handleSubmit}
                            variant="standard"
                            disabled={!description.trim() || description.length > MAX_DESCRIPTION_LENGTH || success || loading}
                            text={
                                loading ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <CircularProgress size={16} sx={{ color: 'white' }} />
                                        <span>Sending...</span>
                                    </Box>
                                ) : 'Submit Report'
                            }
                        />
                    </>
                )}
            </StyledDialogActions>
        </StyledDialog>
    );
};

export default BugReportDialog;
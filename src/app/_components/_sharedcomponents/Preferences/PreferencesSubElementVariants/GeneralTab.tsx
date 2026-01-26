import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Button, Dialog, DialogContent, DialogTitle, Divider, IconButton, Link, TextField, Tooltip } from '@mui/material';
import { useUser } from '@/app/_contexts/User.context';
import { useEffect, useState } from 'react';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    useChangeAvatarMutation,
    useChangeUsernameMutation,
    useUsernameChangeInfoQuery,
} from '@/app/_hooks/queries';
import { validateDiscordUsername } from '@/app/_validators/UsernameValidation/UserValidation';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { roles_colors } from '@/app/_constants/constants';
import { KOFI_LINK } from '@/app/_utils/commonStrings';
import { roleBenefits } from '@/app/_constants/mockData';
import CloseIcon from '@mui/icons-material/Close';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';

function GeneralTab() {
    const { user, updateUsername, updateAvatar } = useUser();
    const queryClient = useQueryClient();

    const { mutateAsync: changeUsername } = useChangeUsernameMutation();
    const { mutateAsync: changeAvatar } = useChangeAvatarMutation();
    const usernameChangeInfoQuery = useUsernameChangeInfoQuery();

    const [username, setUsername] = useState<string>('');
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [errorTitle, setErrorTitle] = useState<string>('Username error');
    const [usernameChangeable, setUsernameChangeable] = useState<boolean>(false);
    const [canSubmitClientSide, setCanSubmitClientSide] = useState<boolean>(false);
    const [messageColor, setMessageColor] = useState<string | null>(null);
    const [userErrorSummary, setUserErrorSummary] = useState<string | null>(null);
    const [userUsernameInfo, setUserUsernameInfo] = useState<string | null>(null);
    const [successfulUsernameChange, setSuccesfulUsernameChange] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<string | undefined>(undefined);
    const [showTooltip, setShowTooltip] = useState(false);
    const [benefitsDialogOpen, setBenefitsDialogOpen] = useState(false);

    const usersId = user?.id ? user.id : '';

    const handleCopyLink = (userId: string) => {
        navigator.clipboard.writeText(userId)
            .then(() => {
                setShowTooltip(true);
                setTimeout(() => setShowTooltip(false), 1000);
            })
            .catch(err => console.error('Failed to copy link', err));
    };

    const handleUsernameInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newUsername = event.target.value;
        setUsername(newUsername);
        setSuccesfulUsernameChange(false); // Clear success message on new input
        setDeckErrorDetails(undefined); // Clear previous server error details

        const validationError = validateDiscordUsername(newUsername);
        setUserErrorSummary(validationError);
        setCanSubmitClientSide(validationError === null && newUsername.trim() !== '');
    };

    const handleChangeUsername = async () => {
        const validationError = validateDiscordUsername(username);
        if (validationError) {
            setUserErrorSummary(validationError);
            setCanSubmitClientSide(false);
            setErrorTitle('Validation Error');
            return;
        }
        setUserErrorSummary(null);

        try {
            const newUsernameFromServer = await changeUsername({
                username: username.trim(),
            });
            setSuccesfulUsernameChange(true);
            setUserUsernameInfo('Username successfully changed!');
            setMessageColor('green');
            setTimeout(() => {
                setSuccesfulUsernameChange(false);
            }, 2000);
            updateUsername(newUsernameFromServer);
            // Invalidate and refetch user query to ensure local state stays in sync with server
            await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
            usernameChangeInfoQuery.refetch();
        } catch (error) {
            console.error('Error changing username:', error);
            setErrorTitle('Profile error');
            if (error instanceof Error) {
                setUserErrorSummary(error.message);
            } else {
                setUserErrorSummary('An unexpected error occurred while changing username.');
                setDeckErrorDetails('Server error when changing username. Please try again later.');
            }
            setSuccesfulUsernameChange(false);
            setCanSubmitClientSide(false);
        }
    };

    const handleChangeAvatar = async (avatar: string) => {
        try {
            const newAvatarFromServer = await changeAvatar({ avatar });
            updateAvatar(newAvatarFromServer);
            // Invalidate and refetch user query to ensure local state stays in sync with server
            await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
        } catch (error) {
            console.error('Error changing avatar:', error);
            setErrorTitle('Avatar error');
            if (error instanceof Error) {
                // setUserErrorSummary(error.message);
            } else {
                setUserErrorSummary('An unexpected error occurred while changing avatar.');
                setDeckErrorDetails('Server error when changing avatar. Please try again later.');
            }
        }
    };

    useEffect(() => {
        const currentUsername = user?.username || '';
        setUsername(currentUsername);

        const validationError = validateDiscordUsername(currentUsername);
        setUserErrorSummary(validationError); // Show initial validation state if any
        setCanSubmitClientSide(
            validationError === null && currentUsername.trim() !== '',
        );
    }, [user]); // Rerun when user object changes

    useEffect(() => {
        if (usernameChangeInfoQuery.data) {
            setUsernameChangeable(usernameChangeInfoQuery.data.canChange);
            setMessageColor(usernameChangeInfoQuery.data.typeOfMessage);
            setUserUsernameInfo(usernameChangeInfoQuery.data.message);
        }

        if (usernameChangeInfoQuery.error) {
            console.error(
                'Failed to get username change info:',
                usernameChangeInfoQuery.error,
            );
            setUserUsernameInfo(
                'Could not retrieve username change policy at this time.',
            );
            setMessageColor('red');
        }
    }, [usernameChangeInfoQuery.data, usernameChangeInfoQuery.error]);

    const isSubmitDisabled = !usernameChangeable || !canSubmitClientSide || username.trim() === (user?.username || '').trim();


    const styles = {
        typographyContainer: { mb: '0.5rem' },
        functionContainer: { mb: '3.5rem' },
        contentContainer: {
            display: 'flex',
            flexDirection: 'column'
        },
        identifierContainer: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center'
        },
        boxStyle: {
            display: 'flex',
            mt: '1em',
        },
        textFieldStyle: {
            backgroundColor: '#3B4252',
            borderTopLeftRadius: '5px',
            borderBottomLeftRadius: '5px',
            width: '20rem',
            '& .MuiInputBase-input': {
                color: '#fff',
            },
            '& .MuiInputBase-input::placeholder': {
                color: '#fff',
            },
        },
        buttonStyle: {
            backgroundColor: '#2F7DB680',
            ml: '2px',
            borderTopLeftRadius: '0px',
            borderBottomLeftRadius: '0px',
            borderTopRightRadius: '5px',
            borderBottomRightRadius: '5px',
            '&:disabled': {
                backgroundColor: '#404040',
                color: '#FFF'
            },
        },
        messageContainer: {
            mt: '0.5rem',
            minHeight: '40px',
            maxWidth: 'calc(20rem + 130px)',
        },
        errorMessageStyle: {
            color: 'var(--initiative-red)',
            fontSize: '0.875rem',
        },
        userUsernameInfoStyle: {
            color: messageColor === 'yellow' ? '#ffd54f' :
                messageColor === 'green' ? '#81c784' :
                    messageColor === 'red' ? 'var(--initiative-red)' :
                        '#B0B0B0',
            fontSize: '0.875rem',
        },
        successMessageStyle: {
            color: 'var(--selection-green)', // Ensure this CSS variable is defined
            fontSize: '0.875rem',
        },
        errorMessageLink: {
            cursor: 'pointer',
            color: 'var(--initiative-red)',
            textDecorationColor: 'var(--initiative-red)',
            ml: '4px'
        },
        avatarRow: {
            mt: '1rem',
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: '12px',
            paddingBottom: '24px',
        },
        avatarItem: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            borderRadius: '8px',
            padding: '6px',
            transition: 'transform 0.1s ease',
            '&:hover': { transform: 'scale(1.03)', backgroundColor: 'rgba(255,255,255,0.08)' },
        },
        avatarItemDisabled: {
            cursor: 'not-allowed',
            opacity: 0.5,
            '&:hover': { transform: 'none', backgroundColor: 'transparent' },
        },
        roleHeaderContainer: {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            mb: '1rem',
        },
        ctaButton: {
            backgroundColor: '#2F7DB680',
            color: '#fff',
            textTransform: 'none',
            borderRadius: '5px',
            padding: '0.2rem 0.5rem',
            fontSize: '0.875rem',
            minWidth: 'auto',
            height: 'fit-content',
            '&:hover': {
                backgroundColor: '#2F7DB6',
            },
        },
        helpIconButton: {
            cursor: 'help',
            color: '#B4DCEB',
            backgroundColor: 'rgba(255,255,255,0.08)',
            width: 18,
            height: 18,
            minWidth: 18,
            padding: 0,
            fontSize: '0.7rem',
            fontWeight: 700,
            mt: '2px',
            '&:hover': { backgroundColor: 'rgba(255,255,255,0.15)' },
        },
    };

    return (
        <>
            <Box sx={styles.functionContainer}>
                <Typography sx={styles.typographyContainer} variant={'h2'}>Profile</Typography>
                <Divider sx={{ mb: '20px' }} />
                <Box sx={styles.contentContainer}>
                    {user && (
                        <Box sx={{ mb: '30px' }}>
                            <Box sx={styles.roleHeaderContainer}>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                                    <Typography variant={'h3'}>Role - <span style={{ color: roles_colors[user?.role as keyof typeof roles_colors] }}>{user?.role}</span></Typography>
                                    <Tooltip title="View all role benefits" arrow>
                                        <IconButton
                                            onClick={() => setBenefitsDialogOpen(true)}
                                            size="small"
                                            aria-label="View all role benefits"
                                            sx={{ ...styles.helpIconButton, cursor: 'pointer' }}
                                        >
                                            ?
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                                <Link
                                    href={KOFI_LINK}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{ textDecoration: 'none' }}
                                >
                                    {user?.role !== 'Enchanted' && <Button
                                        variant="contained"
                                        sx={styles.ctaButton}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <img 
                                                src="/kofi_icon.svg" 
                                                alt="Ko-fi" 
                                                style={{ width: '16px', height: '16px' }} 
                                            />
                                            Upgrade
                                        </Box>
                                    </Button>
                                    }
                                </Link>
                            </Box>
                            <Typography variant={'h3'}>Standard Avatar</Typography>
                            <Box sx={styles.avatarRow}>
                                {Array.from({ length: 12 }, (_, index) => index + 1).map((index) => {
                                    const isSelected = user?.preferences?.avatar === `common/profile-${index}`;
                                    return (
                                        <Box key={index} sx={styles.avatarItem} onClick={() => handleChangeAvatar(`common/profile-${index}`)}>
                                            <PlayerAvatar
                                                avatar={`common/profile-${index}`}
                                                size={72}
                                                sx={{
                                                    border: isSelected ? '3px solid #2F7DB6' : '2px solid rgba(255,255,255,0.3)',
                                                }}
                                            />
                                        </Box>
                                    );
                                })}
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                                <Typography variant={'h3'}>Legendary Avatar</Typography>
                                {user?.role === 'Common' &&
                                    <Tooltip title="Upgrade to Legendary to access more avatar profile images" arrow>
                                        <IconButton
                                            size="small"
                                            aria-label="Upgrade to Legendary to access more avatar profile images"
                                            sx={styles.helpIconButton}
                                        >
                                            ?
                                        </IconButton>
                                    </Tooltip>
                                }
                            </Box>
                            <Box sx={styles.avatarRow}>
                                {Array.from({ length: 28 }, (_, index) => index + 1).map((index) => {
                                    const isSelected = user?.preferences?.avatar === `legendary/profile-${index}`;
                                    return (
                                        <Box key={index} sx={{ ...styles.avatarItem, ...(user?.role === 'Common' && { cursor: 'not-allowed', opacity: 0.5 } )}} onClick={() => user?.role !== 'Common' && handleChangeAvatar(`legendary/profile-${index}`)}>
                                            <PlayerAvatar
                                                avatar={`legendary/profile-${index}`}
                                                size={72}
                                                sx={{
                                                    border: isSelected ? '3px solid #2F7DB6' : '2px solid rgba(255,255,255,0.3)',
                                                }}
                                            />
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>
                    )}
                    {user && (
                        <Box sx={{ mb: '30px' }}>
                            <Typography variant={'h3'}>Username</Typography>
                            <Box sx={styles.boxStyle}>
                                <TextField
                                    placeholder={user?.username || 'Enter new username'}
                                    value={username}
                                    onChange={handleUsernameInputChange}
                                    sx={styles.textFieldStyle}
                                    error={!!userErrorSummary && !successfulUsernameChange} // Show error state on field
                                />
                                <Button
                                    variant="contained"
                                    disabled={isSubmitDisabled}
                                    onClick={handleChangeUsername}
                                    sx={styles.buttonStyle}
                                >
                                    Change Username
                                </Button>
                            </Box>
                            <Box sx={styles.messageContainer}>
                                {userErrorSummary && !successfulUsernameChange ? (
                                    <Typography variant={'body2'} sx={styles.errorMessageStyle}>
                                        {userErrorSummary}
                                        {deckErrorDetails && (
                                            <Link
                                                sx={styles.errorMessageLink}
                                                onClick={() => setErrorModalOpen(true)}
                                            >Details
                                            </Link>
                                        )}
                                    </Typography>
                                ) : successfulUsernameChange ? (
                                    <Typography variant={'body2'} sx={styles.successMessageStyle}>
                                        Username successfully changed!
                                    </Typography>
                                ) : userUsernameInfo ? (
                                    <Typography variant={'body2'} sx={styles.userUsernameInfoStyle}>
                                        {userUsernameInfo}
                                    </Typography>
                                ) : null}
                            </Box>

                            <Typography variant="body2" sx={{ mt: 2, color: '#8C8C8C', fontSize: '0.85rem', maxWidth: 'calc(20rem + 130px)' }}>
                                You can change your username as many times as you want during the <strong>first week after account creation</strong>.
                                After that, you&#39;re limited to <strong>one</strong> change every <strong>month</strong>.
                            </Typography>
                        </Box>
                    )}
                    <Typography variant={'h3'} sx={{ mt: user ? 0 : '1rem' }}>Player ID</Typography>
                    <Box sx={{ ...styles.boxStyle }}>
                        <TextField
                            value={usersId}
                            sx={styles.textFieldStyle}
                        />
                        <Tooltip
                            open={showTooltip}
                            title="Copied!"
                            arrow
                            placement="top"
                        >
                            <Button variant="contained" onClick={() => handleCopyLink(usersId)} sx={styles.buttonStyle}>
                                Copy Identifier
                            </Button>
                        </Tooltip>
                    </Box>
                </Box>
            </Box>
            <ErrorModal
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorTitle}
                errors={deckErrorDetails}
            />
            <Dialog
                open={benefitsDialogOpen}
                onClose={() => setBenefitsDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                slotProps={{ paper: { sx: { backgroundColor: '#2E3440', color: '#fff' } } }}
            >
                <DialogTitle sx={{ position: 'relative', pr: 5, fontSize: '1.5rem', fontWeight: 600 }}>
                    Role benefits
                    <IconButton
                        aria-label="close"
                        onClick={() => setBenefitsDialogOpen(false)}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: 'rgba(255,255,255,0.7)',
                            '&:hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.08)' },
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {Object.entries(roleBenefits).map(([roleKey, data]) => (
                        <Box key={roleKey} sx={{ mb: 2 }}>
                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                sx={{ color: roles_colors[roleKey as keyof typeof roles_colors] ?? '#fff', mb: 0.5 }}
                            >
                                {data.role}
                            </Typography>
                            <Box component="ul" sx={{ pl: 2, m: 0, '& li': { mb: 0.5, color: '#B4DCEB' } }}>
                                {data.benefits.map((b, i) => (
                                    <Typography component="li" variant="body2" key={i}>{b}</Typography>
                                ))}
                            </Box>
                        </Box>
                    ))}
                </DialogContent>
            </Dialog>
        </>
    );
}
export default GeneralTab;
import React from 'react';
import { Box, Button, Typography, Popover, PopoverOrigin } from '@mui/material';
import GameInProgressPlayer from '../GameInProgressPlayer/GameInProgressPlayer';
import { IPublicGameInProgressProps } from '../../HomePageTypes';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';

const PublicMatch: React.FC<IPublicGameInProgressProps> = ({ match }) => {
    const router = useRouter();
    const { user, anonymousUserId } = useUser();
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');

        if (!imageUrl) return;

        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
        }, 300);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };

    const popoverConfig = (): { anchorOrigin: PopoverOrigin, transformOrigin: PopoverOrigin } => {
        return {
            anchorOrigin: {
                vertical: 'center',
                horizontal: 'right',
            },
            transformOrigin: {
                vertical: 'center',
                horizontal: 'left',
            }
        };
    };

    const handleSpectate = async () => {
        try {
            // Register as a spectator with the server
            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/spectate-game`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    gameId: match.id,
                    user: getUserPayload(user),
                }),
                credentials:'include'
            });

            const data = await response.json();
            if (data.success) {
                // Navigate to the game as a spectator
                router.push('/GameBoard?spectator=true');
            } else {
                console.error('Failed to join as spectator:', data.message);
            }
        } catch (error) {
            console.error('Error joining as spectator:', error);
        }
    };

    const styles = {
        cardPopover: {
            borderRadius: '.38em',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: '1.4 / 1',
            width: '24rem',
        },
        box: {
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: '2.5rem',
            pl: '10px',
        },
        matchItems: {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
        },
        matchType: {
            margin: 0,
            mr: '1rem',
        },
        parentBoxStyling: {
            position:'absolute',
        },
    };

    return (
        <>
            <Box sx={styles.box}>
                <Box sx={styles.matchItems}>

                    <Typography variant="body1" sx={styles.matchType}>vs</Typography>

                </Box>
                {!match.isPrivate && (
                    <Button onClick={handleSpectate}>Spectate</Button>
                )}
            </Box>
            <Popover
                id="mouse-over-popover"
                sx={{ pointerEvents: 'none' }}
                open={open}
                anchorEl={anchorElement}
                onClose={handlePreviewClose}
                disableRestoreFocus
                slotProps={{ paper: { sx: { backgroundColor: 'transparent' } } }}
                {...popoverConfig()}
            >
                <Box sx={{ ...styles.cardPopover, backgroundImage: previewImage }} />
            </Popover>
        </>
    );
};

export default PublicMatch;

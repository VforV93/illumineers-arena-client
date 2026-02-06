import Grid from '@mui/material/Grid';
import { Box, Button, Link, Typography } from '@mui/material';
import CardBack from '@/app/_components/_sharedcomponents/Preferences/_subComponents/CardBack';
import { useUser } from '@/app/_contexts/User.context';
import { useChangeCardbackMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { isCardBacksAvailable, Role } from '@/app/_utils/roleUtils';
import { KOFI_LINK } from '@/app/_utils/commonStrings';

const CARDBACK_PREFIX = '/lorcana/cardbacks/card-back';

function CardBackTab() {
    const { user, updateCardback } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeCardback } = useChangeCardbackMutation();

    const cardbacks = [
        { id: '1', source: 'Default' },
        { id: '2', source: 'Reverse' },
        { id: '3', source: 'Reign of the Jaffar' },
        { id: '4', source: 'Azurite Sea' },
        { id: '5', source: 'Ursula returns' },
        { id: '6', source: 'Whispers in the Well' },
        { id: '7', source: 'Winterspell' },
    ];

    const handleChangeCardback = async (cardbackPath: string) => {
        try {
            const newCardbackFromServer = await changeCardback({ cardback: cardbackPath });
            updateCardback(newCardbackFromServer);
            // Invalidate and refetch user query to ensure local state stays in sync with server
            await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
        } catch (error) {
            console.error('Error changing cardback:', error);
        }
    };

    const styles = {
        typographyContainer: {
            mb: '0.5rem',
        },
        contentContainer: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
        },
        infoContainer: {
            mb: '1.5rem',
            p: '0.75rem 1rem',
            borderRadius: '8px',
            backgroundColor: 'rgba(46, 52, 64, 0.9)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
        },
        infoText: {
            color: '#E5E9F0',
            fontSize: '0.9rem',
            maxWidth: '28rem',
        },
        functionContainer: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(10.5rem, 1fr))',
            rowGap: '14px',
            columnGap: '10px',
            mb: '1.5rem',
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
    }

    const cardBacksAvailable = isCardBacksAvailable(user?.role as Role | undefined);

    return (
        <>
            {user && user.role === Role.Common && (
                <Box sx={styles.infoContainer}>
                    <Typography variant="body2" sx={styles.infoText}>
                        Card back customization is available for{' '}
                        <strong>Legendary</strong> and higher roles. Upgrade to unlock all card backs and support the project.
                    </Typography>
                    <Link
                        href={KOFI_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ textDecoration: 'none' }}
                    >
                        <Button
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
                    </Link>
                </Box>
            )}
            <Grid sx={styles.functionContainer}>
                {cardbacks.map((cardback, index) => {
                    const isSelected = user?.preferences?.cardback === cardback.id;
                    return (
                        <CardBack
                            disabled={index > 0 && !cardBacksAvailable}
                            key={cardback.id}
                            image={`${CARDBACK_PREFIX}-${cardback.id}.webp`}
                            source={cardback.source}
                            selected={isSelected}
                            onClick={() => cardBacksAvailable && handleChangeCardback(cardback.id)}
                        />
                    );
                })}
            </Grid>
        </>
    );
}
export default CardBackTab;

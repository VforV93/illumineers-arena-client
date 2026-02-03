import Grid from '@mui/material/Grid';
import CardBack from '@/app/_components/_sharedcomponents/Preferences/_subComponents/CardBack';
import { useUser } from '@/app/_contexts/User.context';
import { useChangeCardbackMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { isCardBacksAvailable, Role } from '@/app/_utils/roleUtils';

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
        contentContainer:{
            display:'flex',
            flexDirection:'row',
            alignItems: 'center'
        },
        functionContainer:{
            display:'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(10.5rem, 1fr))',
            rowGap:'14px',
            columnGap:'10px',
            mb:'1.5rem',
        }
    }

    const cardBacksAvailable = isCardBacksAvailable(user?.role as Role | undefined);

    return (
        <>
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

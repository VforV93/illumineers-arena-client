import React from 'react';
import { Box, Button } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { ICardData } from './CardTypes';
import { DistributionEntry } from '@/app/_hooks/useDistributionPrompt';

interface ICardValueAdjusterProps {
    card: ICardData;
}

const CardValueAdjuster: React.FC<ICardValueAdjusterProps> = ({ card }) => {
    const { updateDistributionPrompt, distributionPromptData, gameState, connectedPlayer } = useGame();

    const handleValueAdjusterClick = (amount: number) => {
        updateDistributionPrompt(card.uuid, amount);
    };

    const currentAmount = distributionPromptData?.valueDistribution.find((entry: DistributionEntry) => entry.uuid === card.uuid)?.amount ?? 0;

    // const atMaxAssignable = isIndirect && distributionPromptData && currentAmount === ((card.willpower ?? 0) - (card.damage ?? 0));

    const type = gameState.players[connectedPlayer]?.promptState.distributeAmongTargets.type;
    const distributeDamage = type === 'distributeDamage' || type === 'distributeIndirectDamage';
    const distributeHealing = type === 'distributeHealing';

    const styles = {
        valueAdjuster: {
            display: 'flex',
            flexDirection: 'row', // ensures left-to-right layout
            direction: 'ltr', // <== override inherited RTL direction
            position: 'absolute',
            top: '85%',
            width: '70%',
            left: '15%',
            height: '20%',
            // border: '1px solid #404040',
            borderRadius: '0.25rem',
            zIndex: 100
        },
        valueAdjusterButton: {
            background: distributeDamage ? 'rgba(219, 19, 29, 0.8)' : distributeHealing && 'rgba(0, 186, 255, 0.8)',
            '&:hover': {
                background: distributeDamage ? 'rgba(219, 19, 29, 1)' : distributeHealing && 'rgba(0, 186, 255, 1)',
            },
            flex: 1,
            fontSize: '1rem',
            minWidth: '50%',
            padding: '.1rem', // overrides the variant "contained"'s padding that was breaking layout
            ':first-of-type': {
                borderRadius: '0.25rem 0px 0px 0.25rem',
                borderRight: '1px solid #404040',
            },
            ':last-of-type': {
                borderRadius: '0px 0.25rem 0.25rem 0px'
            }
        },
    }

    return (
        <Box sx={styles.valueAdjuster}>
            <Button sx={styles.valueAdjusterButton} variant="contained" color="primary" onClick={() => handleValueAdjusterClick(-1)} >-1</Button>
            <Button sx={styles.valueAdjusterButton} variant="contained" color="primary" onClick={() => handleValueAdjusterClick(+1)}>+1</Button>
        </Box>
    );
}

export default CardValueAdjuster;
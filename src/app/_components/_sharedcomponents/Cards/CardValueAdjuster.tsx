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

    const prompt = gameState?.players?.[connectedPlayer]?.promptState?.distributeAmongTargets;
    const type = prompt?.type;
    const distributeDamage = type === 'distributeDamage' || type === 'distributeIndirectDamage';
    const distributeHealing = type === 'distributeHealing';
    const moveDamage = type === 'moveDamage';
    const distributeInk = type === 'distributeInk';

    const valueDistribution = distributionPromptData?.valueDistribution ?? [];
    const currentAmount = valueDistribution.find((entry: DistributionEntry) => entry.uuid === card.uuid)?.amount ?? 0;
    const totalDistributed = valueDistribution.reduce((sum, entry) => sum + entry.amount, 0);
    const amountToDistribute = prompt?.amount ?? 0;
    const remainingAmount = Math.max(0, amountToDistribute - totalDistributed);
    const maxPerTarget = prompt?.maxPerTarget ?? null;
    const atMaxPerTarget = maxPerTarget != null && currentAmount >= maxPerTarget;
    const incrementDisabled = atMaxPerTarget || remainingAmount <= 0;
    const decrementDisabled = currentAmount <= 0;

    const handleValueAdjusterClick = (amount: number) => {
        if (!distributionPromptData) return;
        if (amount > 0 && incrementDisabled) return;
        if (amount < 0 && decrementDisabled) return;
        updateDistributionPrompt(card.uuid, amount);
    };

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
            background: distributeDamage
                ? 'rgba(219, 19, 29, 0.8)'
                : (distributeHealing || moveDamage)
                    ? 'rgba(0, 186, 255, 0.8)'
                    : distributeInk
                        ? 'rgba(123, 97, 255, 0.8)'
                        : undefined,
            '&:hover': {
                background: distributeDamage
                    ? 'rgba(219, 19, 29, 1)'
                    : (distributeHealing || moveDamage)
                        ? 'rgba(0, 186, 255, 1)'
                        : distributeInk
                            ? 'rgba(123, 97, 255, 1)'
                            : undefined,
            },
            '&:disabled': {
                background: 'rgba(128, 128, 128, 0.5)',
                color: 'rgba(255, 255, 255, 0.5)',
                cursor: 'not-allowed',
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
            <Button
                sx={styles.valueAdjusterButton}
                variant="contained"
                color="primary"
                disabled={decrementDisabled}
                onClick={() => handleValueAdjusterClick(-1)}
            >
                -1
            </Button>
            <Button
                sx={styles.valueAdjusterButton}
                variant="contained"
                color="primary"
                disabled={incrementDisabled}
                onClick={() => handleValueAdjusterClick(+1)}
            >
                +1
            </Button>
        </Box>
    );
}

export default CardValueAdjuster;
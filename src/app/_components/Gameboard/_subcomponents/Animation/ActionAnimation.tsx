import React from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/system';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import MusicalNotesAnimation from './MusicalNotesAnimation';
import { useGame } from '@/app/_contexts/Game.context';
import { ICardData, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { cardHoloStyle } from '@/app/_components/_sharedcomponents/Cards/HoloStyle';

interface ILastPlayedCard {
    setId: {
        set: string;
        number: string;
    };
    variant?: {
        variantCardId: string;
        rarity: string;
    };
    cardType: string;
    actionId: string;
    playType: string;
    inkColors: string[];
}

interface IActionCardAnimation {
    card: ILastPlayedCard;
    cardOnLeft: boolean;
}

const actionPop = keyframes({
    '0%': { opacity: 0, transform: 'scale(0.9)' },
    '10%': { opacity: 1, transform: 'scale(1.05)' },
    '20%': { transform: 'scale(1)' },
    '80%': { opacity: 1 },
    '100%': { opacity: 0, transform: 'scale(0.98)' },
});

const ACTION_ANIMATION_LAST_SHOWN_KEY = 'illumineers-arena-actionAnimation-lastShownActionId';

const styles = {
    holoStyle: cardHoloStyle,
    actionOverlay: (left: boolean) => ({
        position: 'absolute' as const,
        top: 0,
        left: left ? '10%' : '0',
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: left ? 'flex-start' : 'center',
        pointerEvents: 'none' as const,
        zIndex: 1000,
    }),
    actionCard: (left: boolean) => ({
        width: left ? '20%' : '18%',
        aspectRatio: '1 / 1.4',
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
        opacity: 1,
        transform: 'scale(1)',
        animation: `${actionPop} 3s ease-in-out both`,
        position: 'relative' as const,
    }),
};

const ActionAnimation: React.FC = () => {
    const { gameState, connectedPlayer } = useGame();
    // Action card animation state
    const [actionCardAnimation, setActionCardAnimation] = React.useState<IActionCardAnimation | null>(null);
    const animationTimeoutRef = React.useRef<number | null>(null);

    // Track previous discard piles to detect changes
    const prevLastplayedCardRef = React.useRef<ILastPlayedCard | undefined>(undefined);

    React.useEffect(() => {
        if (!gameState) return;

        const currentLastPlayed = gameState.clientUIProperties?.lastPlayedCard as ILastPlayedCard | undefined;

        const prevLastPlayed: ILastPlayedCard | undefined = prevLastplayedCardRef.current;

        // Helper to find newly added cards by uuid
        const isNewCard = (prevArr: ILastPlayedCard | undefined, currArr: ILastPlayedCard | undefined) => {
            if (!currArr) return undefined;
            const newId = prevArr?.actionId !== currArr?.actionId;
            return newId ? currArr : undefined;
        };

        const newLastPlayed = isNewCard(prevLastPlayed, currentLastPlayed);

        if (newLastPlayed) {
            // Skip animation if we already showed it (e.g. after refresh or tab focus)
            try {
                const lastShownActionId = sessionStorage.getItem(ACTION_ANIMATION_LAST_SHOWN_KEY);
                if (lastShownActionId === newLastPlayed.actionId) {
                    prevLastplayedCardRef.current = currentLastPlayed;
                    return;
                }
            } catch {
                // sessionStorage unavailable (private mode, etc.) — don't show animation
                prevLastplayedCardRef.current = currentLastPlayed;
                return;
            }

            // Clear any existing animation immediately
            if (animationTimeoutRef.current) {
                window.clearTimeout(animationTimeoutRef.current);
                animationTimeoutRef.current = null;
            }
            // Reset animation state to null first to force remount
            setActionCardAnimation(null);

            // Use requestAnimationFrame to ensure state reset happens before setting new animation
            requestAnimationFrame(() => {
                // Only show animation if we can persist to sessionStorage (otherwise skip)
                try {
                    sessionStorage.setItem(ACTION_ANIMATION_LAST_SHOWN_KEY, newLastPlayed.actionId);
                } catch {
                    prevLastplayedCardRef.current = currentLastPlayed;
                    return;
                }
                const player = gameState.players?.[connectedPlayer];
                const currentPromptType = player?.promptState?.promptType;
                const shouldBeOnLeft = currentPromptType && currentPromptType !== '' && currentPromptType !== 'actionWindow';
                setActionCardAnimation({
                    card: newLastPlayed,
                    cardOnLeft: shouldBeOnLeft,
                });
                animationTimeoutRef.current = window.setTimeout(() => {
                    setActionCardAnimation(null);
                    animationTimeoutRef.current = null;
                }, 3000);
            });
        }

        // Update refs after processing
        prevLastplayedCardRef.current = currentLastPlayed;

        return () => {
            if (animationTimeoutRef.current) {
                window.clearTimeout(animationTimeoutRef.current);
            }
        };
    }, [gameState, connectedPlayer]);

    if (!actionCardAnimation) {
        return null;
    }

    return (
        <>
            <Box
                key={actionCardAnimation.card.actionId}
                sx={styles.actionOverlay(actionCardAnimation.cardOnLeft)}
            >
                <Box
                    sx={{
                        ...styles.actionCard(actionCardAnimation.cardOnLeft),
                        ...(actionCardAnimation.card.variant?.rarity === 'enchanted' ? styles.holoStyle : {}),
                        backgroundImage: `url(${s3URLByCard(actionCardAnimation.card as unknown as ICardData)})`,
                    }}
                >
                </Box>
            </Box>
            {(actionCardAnimation.card.playType === 'playFromHandSing' || actionCardAnimation.card.playType === 'playFromHandSingTogether') && (
                <MusicalNotesAnimation
                    key={`notes-${actionCardAnimation.card.actionId}`}
                    left={actionCardAnimation.cardOnLeft}
                    inkColor={actionCardAnimation.card.inkColors[0] as IInkColor}
                />
            )}
        </>
    );
};

export default ActionAnimation;
export type { IActionCardAnimation, ILastPlayedCard };


import React from 'react';
import { Box, useMediaQuery } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { keyframes } from '@mui/system';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { useScreenOrientation } from '@/app/_utils/useScreenOrientation';
import MusicalNotesAnimation from './MusicalNotesAnimation';
import { useGame } from '@/app/_contexts/Game.context';
import { ICardData, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { cardHoloStyle, isHolo } from '@/app/_components/_sharedcomponents/Cards/HoloUtils';
import { Rarity } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

interface ILastPlayedCard {
    setId: {
        set: string;
        number: string;
    };
    variant?: {
        variantCardId: string;
        rarity: string;
        effect?: string;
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

/** Narrow viewport aligned with GameBoard mobile breakpoint */
const MOBILE_MAX_WIDTH_PX = 640;

function actionCardWidth(left: boolean, isNarrowMobile: boolean, isPortrait: boolean): string {
    if (!isNarrowMobile) {
        return left ? '20%' : '18%';
    }
    if (isPortrait) {
        return left ? 'min(54vw, 250px)' : 'min(68vw, 300px)';
    }
    return left ? 'min(40vw, 240px)' : 'min(52vw, 320px)';
}

function musicalNotesVisualScale(isNarrowMobile: boolean, isPortrait: boolean): number {
    if (!isNarrowMobile) {
        return 1;
    }
    return isPortrait ? 1.22 : 1.12;
}

const styles = {
    actionOverlay: (left: boolean, isNarrowMobile: boolean, isPortrait: boolean) => ({
        position: 'absolute' as const,
        top: 0,
        left: left ? (isNarrowMobile && isPortrait ? '4%' : '10%') : '0',
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: left ? 'flex-start' : 'center',
        paddingLeft: isNarrowMobile ? 'max(0px, env(safe-area-inset-left, 0px))' : 0,
        paddingRight: isNarrowMobile ? 'max(0px, env(safe-area-inset-right, 0px))' : 0,
        pointerEvents: 'none' as const,
        zIndex: 1000,
    }),
    actionCardBase: {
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
    },
};

const ActionAnimation: React.FC = () => {
    const { gameState, connectedPlayer } = useGame();
    const isNarrowMobile = useMediaQuery(`(max-width:${MOBILE_MAX_WIDTH_PX}px)`);
    const { isPortrait } = useScreenOrientation();
    // Action card animation state
    const [actionCardAnimation, setActionCardAnimation] = React.useState<IActionCardAnimation | null>(null);
    const animationTimeoutRef = React.useRef<number | null>(null);

    // Track previous last played card to detect changes
    const prevLastplayedCardRef = React.useRef<ILastPlayedCard | undefined>(undefined);
    const isFirstRunRef = React.useRef(true);

    React.useEffect(() => {
        if (!gameState) return;

        const currentLastPlayed = gameState.clientUIProperties?.lastPlayedCard as ILastPlayedCard | undefined;

        // On first run, seed the ref with whatever is already in state so we
        // don't replay an animation that already happened before this mount.
        if (isFirstRunRef.current) {
            isFirstRunRef.current = false;
            prevLastplayedCardRef.current = currentLastPlayed;
            return;
        }

        const prevLastPlayed: ILastPlayedCard | undefined = prevLastplayedCardRef.current;

        // Helper to find newly added cards by uuid
        const isNewCard = (prevArr: ILastPlayedCard | undefined, currArr: ILastPlayedCard | undefined) => {
            if (!currArr) return undefined;
            const newId = prevArr?.actionId !== currArr?.actionId;
            return newId ? currArr : undefined;
        };

        const newLastPlayed = isNewCard(prevLastPlayed, currentLastPlayed);

        if (newLastPlayed) {
            // Clear any existing animation immediately
            if (animationTimeoutRef.current) {
                window.clearTimeout(animationTimeoutRef.current);
                animationTimeoutRef.current = null;
            }
            // Reset animation state to null first to force remount
            setActionCardAnimation(null);

            // Use requestAnimationFrame to ensure state reset happens before setting new animation
            requestAnimationFrame(() => {
                // Capture the promptType at the moment the card is set to animate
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

    const cardWidth = actionCardWidth(
        actionCardAnimation.cardOnLeft,
        isNarrowMobile,
        isPortrait,
    );
    const notesScale = musicalNotesVisualScale(isNarrowMobile, isPortrait);

    return (
        <>
            <Box
                key={actionCardAnimation.card.actionId}
                sx={styles.actionOverlay(
                    actionCardAnimation.cardOnLeft,
                    isNarrowMobile,
                    isPortrait,
                )}
            >
                <Box
                    sx={
                        {
                            ...styles.actionCardBase,
                            width: cardWidth,
                            ...(actionCardAnimation.card.variant &&
                            isHolo(
                                actionCardAnimation.card.variant.rarity as Rarity,
                                actionCardAnimation.card.variant.effect as Rarity | undefined,
                            )
                                ? cardHoloStyle(
                                      actionCardAnimation.card.variant.variantCardId,
                                      actionCardAnimation.card.variant.rarity as Rarity,
                                      actionCardAnimation.card.variant.effect,
                                  )
                                : {}),
                            backgroundImage: `url(${s3URLByCard(actionCardAnimation.card as unknown as ICardData)})`,
                        } as SxProps<Theme>
                    }
                >
                </Box>
            </Box>
            {(actionCardAnimation.card.playType === 'playFromHandSing' || actionCardAnimation.card.playType === 'playFromHandSingTogether') && (
                <MusicalNotesAnimation
                    key={`notes-${actionCardAnimation.card.actionId}`}
                    left={actionCardAnimation.cardOnLeft}
                    inkColor={actionCardAnimation.card.inkColors[0] as IInkColor}
                    visualScale={notesScale}
                />
            )}
        </>
    );
};

export default ActionAnimation;
export type { IActionCardAnimation, ILastPlayedCard };


import React, { useRef, useLayoutEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { IDeckDiscardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';

const DeckDiscard: React.FC<IDeckDiscardProps> = ({ trayPlayer, isOpponent = false }) => {
    const { gameState, connectedPlayer } = useGame();
    const { togglePopup, popups } = usePopup();
    const { isPortrait } = useScreenOrientation();

    // Refs for individual card containers
    const discardRef = useRef<HTMLDivElement>(null);
    const deckRef = useRef<HTMLDivElement>(null);

    // Individual ratio states (measured but not currently used elsewhere)
    const [, setIsDiscardWiderThanTall] = useState(false);
    const [, setIsDeckWiderThanTall] = useState(false);

    // Use a more stable layout effect for dimension measurements
    useLayoutEffect(() => {
        let debounceTimer: number;
        const containerRatio = 1 / 1.4; // Card aspect ratio

        const checkRatios = () => {
            // Clear any pending timer
            clearTimeout(debounceTimer);

            // Debounce the check to avoid feedback loops
            debounceTimer = window.setTimeout(() => {
                // Check discard ratio
                if (discardRef.current) {
                    const { width, height } = discardRef.current.getBoundingClientRect();
                    const spaceRatio = width / height;
                    // Only update if there's a significant difference to avoid oscillation
                    if (Math.abs(spaceRatio - containerRatio) > 0.05) {
                        setIsDiscardWiderThanTall(spaceRatio > containerRatio);
                    }
                }

                // Check deck ratio
                if (deckRef.current) {
                    const { width, height } = deckRef.current.getBoundingClientRect();
                    const spaceRatio = width / height;
                    if (Math.abs(spaceRatio - containerRatio) > 0.05) {
                        setIsDeckWiderThanTall(spaceRatio > containerRatio);
                    }
                }
            }, 100); // 100ms debounce
        };

        // Check initially
        checkRatios();

        // Attach resize listener
        window.addEventListener('resize', checkRatios);

        return () => {
            clearTimeout(debounceTimer);
            window.removeEventListener('resize', checkRatios);
        };
    }, [isPortrait]); // Re-run when portrait mode changes

    const topDiscardCard = gameState?.players[trayPlayer]?.cardPiles['discard'].at(-1);
    const topDiscardCardUrlFull = topDiscardCard && typeof topDiscardCard === 'object' ? `url(${s3URLByCard(topDiscardCard)})` : 'none';
    const topDiscardCardType = topDiscardCard && typeof topDiscardCard === 'object' ? topDiscardCard.type : 'character';
    const selectableDiscardCard = gameState.players[trayPlayer].cardPiles.discard.some((item: { selectable: boolean }) => item.selectable === true);

    const handleDiscardToggle = () => {
        const playerName = connectedPlayer != trayPlayer ? 'Your Opponent\'s' : 'Your';
        const existingPopup = popups.find(popup => popup.uuid === `${trayPlayer}-discard`);

        if (existingPopup && existingPopup.source === PopupSource.PromptState) {
            // TODO: allow game propt to be toggled
            // const { type, ...restData } = existingPopup
            // togglePopup(type, {
            //     ...restData
            // });
        } else {
            togglePopup('pile', {
                uuid: `${trayPlayer}-discard`,
                title: `${playerName} discard`,
                cards: gameState?.players[trayPlayer]?.cardPiles['discard'],
                source: PopupSource.User,
                buttons: null,
                cardback: playerCardback,
                isPlayableInside: true,
            })
        }
    }

    // Use the custom hook for popover functionality
    const {
        anchorElement,
        open,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: {
            vertical: connectedPlayer != trayPlayer ? 'top' : 'bottom',
            horizontal: 'right',
        },
        defaultTransformOrigin: {
            vertical: connectedPlayer != trayPlayer ? 'top' : 'bottom',
            horizontal: 'left',
        }
    });

    // Get the cardback from the player's settings, fallback to default
    const playerCardback = gameState?.players[trayPlayer]?.user?.settings?.cardback || '1';
    const cardbackUrl = `/lorcana/cardbacks/card-back-${playerCardback}.webp`;

    const styles = {
        containerStyle: {
            ...debugBorder('yellow'),
            display: 'flex',
            flexDirection: isOpponent ? 'column' : 'column-reverse',
            minHeight: '0',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.2rem',
            width: '100%',
        },
        discard: {
            discardCardStyle: {
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                height: '45%',
                width: '100%',
                borderRadius: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '0',
                border: selectableDiscardCard ? '2px solid var(--selection-green)' : '2px solid rgba(0, 0, 0, 0.1)',
            },
            discardImageLayer: {
                position: 'absolute',
                inset: 0,
                backgroundImage: topDiscardCardUrlFull,
                backgroundPosition: 'top',
                backgroundSize: 'cover',
                backgroundRepeat: 'no-repeat',
                filter: 'grayscale(80%)',
                zIndex: 0,
            },
            discardContentStyle: {
                position: 'relative',
                zIndex: 1,
                fontFamily: 'var(--font-barlow), sans-serif',
                fontWeight: '800',
                fontSize: '1.2em',
                color: 'white',
                textAlign: 'center',
            },
        },
        deck: {
            deckCardStyle: {
                backgroundPosition: 'center center',
                backgroundSize: 'cover',
                backgroundImage: `url('${cardbackUrl}')`,
                backgroundRepeat: 'no-repeat',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '45%',
                width: '100%',
                // aspectRatio: '1',
                minHeight: '0',
                borderRadius: '0.5rem',
                border: '2px solid rgba(0, 0, 0, 0.5)',
            },

            deckContentStyle: {
                fontFamily: 'var(--font-barlow), sans-serif',
                fontWeight: '800',
                fontSize: 'clamp(0.8rem, 0.6rem + 0.6vw, 1.5rem)',
                color: 'white',
                textAlign: 'center',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'rgba(0, 0, 0, .75)',
                borderRadius: '100px',
                width: '35%',
                height: 'auto',
            }
        }
    }

    const deckComponent = <Typography sx={styles.deck.deckContentStyle}>{gameState?.players[trayPlayer].numCardsInDeck ?? 50}</Typography>

    return (
        <Box key={isOpponent ? 'opponent-deck-discard' : 'player-deck-discard'} sx={styles.containerStyle}>
            <Box
                ref={discardRef}
                sx={styles.discard.discardCardStyle}
                onMouseEnter={(event) => handlePreviewOpen(event, topDiscardCardUrlFull)}
                onMouseLeave={handlePreviewClose}
                onClick={handleDiscardToggle}
            >
                <Box sx={styles.discard.discardImageLayer} />
            </Box>
            {topDiscardCardUrlFull !== 'none' && (
                <CardPreviewPopover
                    open={open}
                    anchorElement={anchorElement}
                    onClose={handlePreviewClose}
                    cardType={topDiscardCardType}
                    previewImage={topDiscardCardUrlFull}
                    anchorOrigin={popoverConfig().anchorOrigin}
                    transformOrigin={popoverConfig().transformOrigin}
                />
            )}
            <Box ref={deckRef} sx={styles.deck.deckCardStyle}>
                {deckComponent}
            </Box>
        </Box>
    );
};

export default DeckDiscard;

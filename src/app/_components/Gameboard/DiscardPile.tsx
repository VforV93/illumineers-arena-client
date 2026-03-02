'use client';

import { Box, SxProps, Typography } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';

interface DiscardPileProps {
    cardCount?: number;
    /** When provided, shows top card and enables click/hover (pile popup + card preview). */
    trayPlayer?: string;
    isOpponent?: boolean;
    /** Smaller size for mobile layout */
    compactSize?: boolean;
    sx?: SxProps;
}

export default function DiscardPile({ cardCount = 0, trayPlayer, isOpponent = false, compactSize = false, sx }: DiscardPileProps) {
    const { gameState, connectedPlayer } = useGame();
    const { togglePopup, popups } = usePopup();

    const discardPile = trayPlayer ? gameState?.players[trayPlayer]?.cardPiles?.['discard'] : undefined;
    const topDiscardCard = discardPile?.at(-1);
    const topDiscardCardUrlFull =
        topDiscardCard && typeof topDiscardCard === 'object'
            ? `url(${s3URLByCard(topDiscardCard)})`
            : 'none';
    const topDiscardCardType =
        topDiscardCard && typeof topDiscardCard === 'object' ? topDiscardCard.type : 'character';
    const selectableDiscardCard =
        Array.isArray(discardPile) &&
        discardPile.some((item: { selectable?: boolean }) => item.selectable === true);

    const handleDiscardToggle = () => {
        if (!trayPlayer || !gameState?.players[trayPlayer]) return;
        const playerName = connectedPlayer !== trayPlayer ? "Your Opponent's" : 'Your';
        const existingPopup = popups.find((popup) => popup.uuid === `${trayPlayer}-discard`);
        const playerCardback =
            gameState?.players[trayPlayer]?.user?.settings?.cardback || '1';

        if (existingPopup && existingPopup.source === PopupSource.PromptState) {
            // TODO: allow game prompt to be toggled
        } else {
            togglePopup('pile', {
                uuid: `${trayPlayer}-discard`,
                title: `${playerName} discard`,
                cards: gameState.players[trayPlayer].cardPiles['discard'],
                source: PopupSource.User,
                buttons: null,
                cardback: playerCardback,
                isPlayableInside: true,
            });
        }
    };

    const {
        anchorElement,
        open,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: {
            vertical: connectedPlayer !== trayPlayer ? 'top' : 'bottom',
            horizontal: 'right',
        },
        defaultTransformOrigin: {
            vertical: connectedPlayer !== trayPlayer ? 'top' : 'bottom',
            horizontal: 'left',
        },
    });

    const hasCardLogic = Boolean(trayPlayer && gameState?.players[trayPlayer]);
    const discardCount = hasCardLogic && Array.isArray(discardPile) ? discardPile.length : 0;

    // Same card ratio as DeckPile: 60×84px (Lorcana 1:1.4); compact: ~0.7 scale
    const pileW = compactSize ? '56px' : '80px';
    const cardW = compactSize ? '42px' : '60px';
    const cardH = compactSize ? '59px' : '84px';
    const countFontSize = compactSize ? '1rem' : '1.5rem';

    const styles = {
        discardPile: {
            position: 'relative' as const,
            width: pileW,
            height: cardH,
            flexShrink: 0,
            borderRadius: compactSize ? '0.375rem' : '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: selectableDiscardCard
                ? '2px solid var(--selection-green)'
                : '2px solid rgba(0, 0, 0, 0.1)',
            cursor: trayPlayer ? 'pointer' : 'default',
        },
        cardFrame: {
            width: cardW,
            height: cardH,
            borderRadius: compactSize ? '0.25rem' : '0.375rem',
            overflow: 'hidden' as const,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            flexShrink: 0,
            position: 'relative' as const,
        },
        discardImageLayer: {
            width: '100%',
            height: '100%',
            backgroundImage: topDiscardCardUrlFull,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            filter: 'grayscale(80%)',
        },
        pileCount: {
            position: 'absolute' as const,
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: countFontSize,
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
        },
    };

    const showCard = hasCardLogic && topDiscardCardUrlFull !== 'none';

    return (
        <Box
            sx={{ ...styles.discardPile, ...sx }}
            onMouseEnter={
                hasCardLogic
                    ? (event) => handlePreviewOpen(event, topDiscardCardUrlFull)
                    : undefined
            }
            onMouseLeave={hasCardLogic ? handlePreviewClose : undefined}
            onClick={hasCardLogic ? handleDiscardToggle : undefined}
        >
            {discardCount > 0 ? (
                <Box sx={styles.cardFrame}>
                    {showCard ? (
                        <Box sx={styles.discardImageLayer} />
                    ) : (
                        <Box
                            sx={{
                                width: '100%',
                                height: '100%',
                                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            }}
                        />
                    )}
                    <Typography sx={styles.pileCount}>{discardCount}</Typography>
                </Box>
            ) : (
                <Typography sx={styles.pileCount}>{discardCount}</Typography>
            )}
            {showCard && (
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
        </Box>
    );
}

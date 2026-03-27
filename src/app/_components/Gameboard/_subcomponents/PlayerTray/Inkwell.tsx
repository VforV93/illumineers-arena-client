import React, { useEffect } from 'react';
import { Card, Box, Typography } from '@mui/material';
import Image from 'next/image';
import { useDrop } from 'react-dnd';
import { s3TokenImageURL, s3URLByCard } from '@/app/_utils/s3Utils';
import { debugBorder } from '@/app/_utils/debug';
import { IResourcesProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import {
    DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN,
    DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN,
} from '@/app/_contexts/dropHighlightStyles';
import { CardStyle, CardActionType, ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { hasLegalAction } from '@/app/_components/_sharedcomponents/Cards/cardUtils';

/**
 * Determines if resources should use column style based on screen size and orientation
 */
// const useResourceLayout = () => {
//     const theme = useTheme();
//     const { isPortrait } = useScreenOrientation();

//     // use desktopHD (1600px) as breakpoint for going 'narrow'
//     const isSmallScreen = useMediaQuery(theme.breakpoints.down('desktopHD'));
//     // Never use column style in portrait mode, regardless of screen size
//     // In landscape, use column style only on smaller screens
//     const shouldUseColumnStyle = !isPortrait && isSmallScreen;

//     return { shouldUseColumnStyle, isPortrait };
// };

const INKWELL_ID = 'inkwell-player';

const Inkwell: React.FC<IResourcesProps> = ({
    trayPlayer
}) => {
    const { gameState, connectedPlayer, sendGameMessage } = useGame();
    const dropHighlight = useDropHighlight();
    const { togglePopup, popups } = usePopup();
    const isOpponent = trayPlayer !== connectedPlayer;

    const canDropInk = (item: { card: ICardData }) => {
        if (isOpponent) return false;
        const c = item.card;
        return (
            hasLegalAction(c, CardActionType.Ink) &&
            c.zone === 'hand' &&
            c.selectable &&
            c.controllerId === connectedPlayer &&
            (gameState?.players[connectedPlayer]?.promptState?.promptType === 'ink' ||
                gameState?.players[connectedPlayer]?.promptState?.promptType === 'actionWindow')
        );
    };

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropInk,
        drop: (item: { card: ICardData }) => {
            if (!canDropInk(item)) return;
            const promptType = gameState?.players[connectedPlayer]?.promptState?.promptType;
            const promptUuid = gameState?.players[connectedPlayer]?.promptState?.promptUuid;
            const buttons = gameState?.players[connectedPlayer]?.promptState?.buttons as { command: string; arg: string; uuid: string }[] | undefined;
            if (promptType === 'ink' && promptUuid && buttons) {
                sendGameMessage(['cardClicked', item.card.uuid]);
                const doneButton = buttons.find((b) => b.arg === 'done');
                if (doneButton) sendGameMessage([doneButton.command, doneButton.arg, doneButton.uuid]);
            } else if (promptType === 'actionWindow') {
                sendGameMessage(['directAction', { sourceCardUuid: item.card.uuid, actionType: 'ink' }]);
            }
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    useEffect(() => {
        if (isOver && canDrop && !isOpponent && dropHighlight) {
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.OTHER, INKWELL_ID, 'ink');
            return () => dropHighlight.releaseHighlight(INKWELL_ID);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(INKWELL_ID);
    }, [isOver, canDrop, isOpponent, dropHighlight]);

    const showDropHighlight = !isOpponent && isOver && canDrop;
    // const { shouldUseColumnStyle, isPortrait } = useResourceLayout();

    const {
        anchorElement,
        open,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
        previewImage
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

    const availableInk = gameState.players[trayPlayer].availableInk;
    const totalInk = gameState.players[trayPlayer].cardPiles.inkwell.length;
    const selectableInk = gameState.players[trayPlayer].cardPiles.inkwell.some((item: { selectable: boolean }) => item.selectable === true);

    const inkwellCards = gameState.players[trayPlayer].cardPiles.inkwell as ICardData[];
    const visibleCards: ICardData[] = inkwellCards.filter((item) => Boolean(item.id));

    const handleResourceToggle = () => {
        const playerName = connectedPlayer != trayPlayer ? 'Your Opponent\'s' : 'Your';
        const playerCardback = gameState?.players[trayPlayer]?.user?.settings?.cardback || '1';
        const existingPopup = popups.find(popup => popup.uuid === `${trayPlayer}-resources`);

        if (existingPopup && existingPopup.source === PopupSource.PromptState) {
        } else {
            togglePopup('pile', {
                uuid: `${trayPlayer}-inkwell`,
                title: `${playerName} Inkwell`,
                cards: gameState?.players[trayPlayer]?.cardPiles['inkwell'],
                source: PopupSource.User,
                buttons: null,
                cardback: playerCardback
            })
        }
    }

    // ------------------------STYLES------------------------//
    const styles = {
        cardStyle: {
            width: '60%',
            maxHeight: '100%',
            background: selectableInk ? 'rgba(114, 249, 121, 0.08)' : 'transparent',
            display: 'flex',
            position: 'relative',
            borderRadius: '5px',
            justifyContent: 'center',
            alignItems: 'center',
            transition: 'background-color 0.3s ease',
            padding: '0.4rem',
            overflow: 'visible',
            cursor: 'pointer',
            border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            ...(!selectableInk && debugBorder('purple')),
            '&:hover': {
                background:
                    trayPlayer === connectedPlayer
                        ? 'rgba(255, 255, 255, 0.1)'
                        : 'rgba(0, 0, 0, 0.4)',
            },
            ...(showDropHighlight && {
                boxShadow: selectableInk
                    ? DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN
                    : DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN,
            }),
        },

        imageStyle: {
            width: '2rem',
            height: 'auto',
            alignSelf: 'auto',
        },
        outerBoxStyle: {
            ...debugBorder('red'),
            display: 'flex',
            alignItems: 'center',
            flexDirection: 'row',
            gap: '0.25rem',
            height: '100%',
            justifyContent: 'flex-start',

        },
        boxStyle: {
            ...debugBorder('green'),
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'row',
            position: 'relative',
            gap: '0.5rem',
            zIndex: 1,
            margin: '0.25rem',
        },
        availableInkText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: 'clamp(0.8rem, 0.6rem + 0.6vw, 1.5rem)',
            color: 'white',
            padding: '0 0.25rem 0 0.25rem',
        },
        totalInkText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: 'clamp(0.8rem, 0.6rem + 0.6vw, 1.5rem)',
            color: 'white',
        },
        visibleCardsContainer: {
            width: '40%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3rem',
        },
        visibleCardThumb: {
            width: '90%',
            overflow: 'hidden',
            aspectRatio: '1',
            borderRadius: '.2em',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            boxShadow: '0 0 6px rgba(0,0,0,0.6)',
        },
    };


    return (
        <Box sx={styles.outerBoxStyle}>
            <Card
                ref={dropRef as unknown as React.Ref<HTMLDivElement>}
                sx={styles.cardStyle}
                onClick={handleResourceToggle}
            >

                <Box sx={styles.boxStyle}>
                    <Image
                        src={s3TokenImageURL('resource-icon')}
                        alt="Inkwell Icon"
                        style={styles.imageStyle}
                        height={54}
                        width={54}
                    />
                    <Typography sx={styles.availableInkText}>
                        {availableInk}/
                        <Typography component={'span'} sx={styles.totalInkText}>{totalInk}</Typography>
                    </Typography>
                </Box>

            </Card>
            <Box sx={styles.visibleCardsContainer}>
                {visibleCards.length > 0 && (
                    visibleCards.slice(-3).map((card: ICardData) => (
                        <React.Fragment key={card.id}>
                            <Box
                                key={card.id}
                                sx={{
                                    ...styles.visibleCardThumb,
                                    backgroundImage: `url(${s3URLByCard(card, CardStyle.InPlay)})`
                                }}
                                onMouseEnter={(event) => handlePreviewOpen(event, `url(${s3URLByCard(card)})`)}
                                onMouseLeave={handlePreviewClose}
                            />

                            <CardPreviewPopover
                                open={open}
                                anchorElement={anchorElement}
                                onClose={handlePreviewClose}
                                cardType={card.type}
                                previewImage={previewImage}
                                anchorOrigin={popoverConfig().anchorOrigin}
                                transformOrigin={popoverConfig().transformOrigin}
                            />

                        </React.Fragment>
                    ))
                )}
            </Box>



        </Box>
    );
};

export default Inkwell;

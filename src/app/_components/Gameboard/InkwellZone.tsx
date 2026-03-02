'use client';

import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import Image from 'next/image';
import { useDrop } from 'react-dnd';
import { s3TokenImageURL, s3URLByCard } from '@/app/_utils/s3Utils';
import { CardStyle, CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

interface InkwellZoneProps {
    available: number;
    total: number;
    isCompact?: boolean;
    /** Carte inkwell da mostrare in modalità non-compact (tutte con GameCard InPlay) */
    cards: ICardData[];
    selectableInk?: boolean;
    isOpponent?: boolean;
    cardback: string;
    /** Se fornito, in versione compatta la zona è cliccabile e apre il popup con la lista (come DiscardPile) */
    trayPlayer?: string;
}

function InkwellZone({
    available,
    total,
    isCompact = false,
    cards,
    selectableInk = false,
    isOpponent = false,
    cardback,
    trayPlayer,
}: InkwellZoneProps) {
    const [previewCardType, setPreviewCardType] = useState<string>('character');
    const { connectedPlayer, sendGameMessage, gameState } = useGame();
    const { togglePopup, popups } = usePopup();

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

    const showDropHighlight = !isOpponent && isOver && canDrop;

    const handleInkwellToggle = () => {
        if (!trayPlayer) return;
        const playerName = connectedPlayer !== trayPlayer ? "Your Opponent's" : 'Your';
        const existingPopup = popups.find((popup) => popup.uuid === `${trayPlayer}-inkwell`);
        if (existingPopup && existingPopup.source === PopupSource.PromptState) {
            return;
        }
        togglePopup('pile', {
            uuid: `${trayPlayer}-inkwell`,
            title: `${playerName} Inkwell`,
            cards,
            source: PopupSource.User,
            buttons: null,
            cardback,
        });
    };

    const {
        anchorElement,
        open,
        previewImage,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: {
            vertical: isOpponent ? 'top' : 'bottom',
            horizontal: 'right',
        },
        defaultTransformOrigin: {
            vertical: isOpponent ? 'top' : 'bottom',
            horizontal: 'left',
        },
    });

    // Tre gruppi: exerted true (pile), exerted false (pile), visibili con id (singole)
    const visibleUngroupedExertedTrue = cards.filter((c) => Boolean(c?.id) && c.exerted === true);
    const visibleUngroupedExertedFalse = cards.filter((c) => Boolean(c?.id) && c.exerted === false);

    const exertedTrue = cards.filter((c) => !c?.id && c.exerted === true);
    const exertedFalse = cards.filter((c) => !c?.id && c.exerted === false);

    const cardbackUrl = `/lorcana/cardbacks/card-back-${cardback}.webp`;

    const openPreviewForCard = (event: React.MouseEvent<HTMLElement>, card: ICardData) => {
        setPreviewCardType(card.type ?? 'character');
        handlePreviewOpen(event, `url(${s3URLByCard(card, CardStyle.Plain)})`);
    };

    const styles = {
        inkwellZone: {
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 0,
            width: isCompact ? '70px' : 'auto',
            flexShrink: isCompact ? 0 : 1,
            // keep a consistent height even when there are no cards
            minHeight: isCompact ? '59px' : 'calc(3rem * 1.4 + 0.5rem)',
            // non-compact: bordo su tutta la zone
            ...(!isCompact && {
                border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            }),
        },
        // --- Compact: icona sopra, testo sotto (cliccabile come DiscardPile per aprire lista) ---
        inkwellCompact: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25rem',
            padding: '0.35rem 0.5rem',
            borderRadius: '5px',
            background: selectableInk ? 'rgba(114, 249, 121, 0.08)' : 'transparent',
            border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            transition: 'background-color 0.3s ease',
            width: '100%',
            height: '100%',
            ...(trayPlayer && {
                cursor: 'pointer',
                '&:hover': {
                    background: 'rgba(255, 255, 255, 0.1)',
                },
            }),
        },
        imageStyleCompact: {
            width: '2rem',
            height: 'auto',
            flexShrink: 0,
        },
        // --- Non-compact: carte in primo piano, count/total in basso a destra, in hover ben visibile e ingrandito ---
        nonCompactRoot: {
            right: 0,
            bottom: 0,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            padding: '0.25rem',
        },
        nonCompactCountText: {
            position: 'absolute',
            right: '0.5rem',
            top: '50%',
            transform: 'translateY(-50%)',
            lineHeight: '1',
            pointerEvents: 'none',
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: 'clamp(1.25rem, 2.5vw, 2rem)',
            color: 'rgba(255, 255, 255, 0.35)',
            transition: 'color 0.2s ease, font-size 0.2s ease, text-shadow 0.2s ease',
        },
        // Testo count in compact (stesso font, size leggermente più grande)
        inkTextCompact: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: '1rem',
            color: 'white',
        },
        visibleCardsContainer: {
            position: 'relative',
            zIndex: 1,
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingLeft: '0.5rem',
            gap: '0.35rem',
            overflow: 'auto',
        },
        // Altezza fissa dal ratio InPlay (367/376) per evitare stretch in flex
        gameCardWrapper: {
            width: '3rem',
            height: 'calc(3rem * 1.4)',
            borderRadius: '0.375rem',

            flexShrink: 0,
            flexGrow: 0,
            overflow: 'hidden',
            display: 'block',
            '& > div': { width: '100%', height: '100%', minHeight: 0 },
        },
        /** Pile stile DeckPile: cardback unica con numero centrale */
        pileContainer: {
            width: '4rem',
            flexShrink: 0,
            flexGrow: 0,
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative' as const,
        },
        pileCardBack: (cardbackUrl: string, exerted: boolean) => ({
            width: '3rem',
            height: 'calc(3rem * 1.4)',
            borderRadius: '0.375rem',
            backgroundColor: '#1a1a2e',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backgroundImage: `url(${cardbackUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: exerted ? 'grayscale(100%)' : 'none',
            rotate: exerted ? '90deg' : '0deg',
            margin: exerted ? ' 0 0.5rem' : '0',
        }),
        pileCount: {
            position: 'absolute' as const,
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={[
                styles.inkwellZone,
                showDropHighlight && {
                    border: '2px solid var(--selection-green)',
                    boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                },
            ]}
        >
            {isCompact ? (
                <Box
                    sx={styles.inkwellCompact}
                    onClick={trayPlayer ? handleInkwellToggle : undefined}
                    role={trayPlayer ? 'button' : undefined}
                    aria-label={trayPlayer ? 'Show inkwell cards' : undefined}
                >
                    <Image
                        src={s3TokenImageURL('resource-icon')}
                        alt="Inkwell"
                        style={styles.imageStyleCompact}
                        height={48}
                        width={48}
                    />
                    <Typography sx={styles.inkTextCompact}>
                        {available}/
                        <Typography component="span" sx={styles.inkTextCompact}>
                            {total}
                        </Typography>
                    </Typography>
                </Box>
            ) : (
                <Box sx={styles.nonCompactRoot}>
                    <Typography component="span" className="countTotal" sx={styles.nonCompactCountText}>
                        {available}/{total}
                    </Typography>
                    <Box sx={styles.visibleCardsContainer}>
                        {cards.length > 0 ? (
                            <>
                                {exertedTrue.length > 0 && (
                                    <Box sx={styles.pileContainer}>
                                        <Box sx={styles.pileCardBack(cardbackUrl, true)} />
                                        <Typography sx={styles.pileCount}>{exertedTrue.length}</Typography>
                                    </Box>
                                )}
                                {exertedFalse.length > 0 && (
                                    <Box sx={styles.pileContainer}>
                                        <Box sx={styles.pileCardBack(cardbackUrl, false)} />
                                        <Typography sx={styles.pileCount}>{exertedFalse.length}</Typography>
                                    </Box>
                                )}
                                {visibleUngroupedExertedTrue.map((card: ICardData) => (
                                    <Box
                                        key={card.uuid ?? card.id}
                                        sx={{
                                            ...styles.pileCardBack(s3URLByCard(card, CardStyle.Plain), true),
                                            cursor: 'pointer',
                                        }}
                                        onMouseEnter={(e) => openPreviewForCard(e, card)}
                                        onMouseLeave={handlePreviewClose}
                                    />
                                ))}
                                {visibleUngroupedExertedFalse.map((card: ICardData) => (
                                    <Box
                                        key={card.uuid ?? card.id}
                                        sx={{
                                            ...styles.pileCardBack(s3URLByCard(card, CardStyle.Plain), false),
                                            cursor: 'pointer',
                                        }}
                                        onMouseEnter={(e) => openPreviewForCard(e, card)}
                                        onMouseLeave={handlePreviewClose}
                                    />
                                ))}
                            </>
                        ) : (
                            <Typography sx={styles.zonePlaceholder}>Inkwell</Typography>
                        )}
                    </Box>
                    {!isCompact && (visibleUngroupedExertedTrue.length > 0 || visibleUngroupedExertedFalse.length > 0) && (
                        <CardPreviewPopover
                            open={open}
                            anchorElement={anchorElement}
                            onClose={handlePreviewClose}
                            cardType={previewCardType}
                            previewImage={previewImage}
                            anchorOrigin={popoverConfig().anchorOrigin}
                            transformOrigin={popoverConfig().transformOrigin}
                        />
                    )}
                </Box>
            )}
        </Box>
    );
}

export default React.memo(InkwellZone);

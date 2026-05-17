'use client';

import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { useDrop } from 'react-dnd';
import { CDN_ENDPOINT_CATALOG, s3TokenImageURL, s3URLByCard } from '@/app/_utils/s3Utils';
import { CardStyle, CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import { DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN } from '@/app/_contexts/dropHighlightStyles';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';
import { useBreakpointName } from '@/app/_components/Gameboard/_subcomponents/useBreakpointName';
import { registerZone, unregisterZone, zoneKey } from './_subcomponents/Animation/zoneRegistry';

const INKWELL_ZONE_ID = 'inkwell-zone-player';

interface InkwellZoneProps {
    available: number;
    total: number;
    /**
     * Narrow strip + popup list layout. Kept for future layouts (e.g. sidebar-dense boards);
     * `GameBoardCompact` uses the full inkwell like mobile and does not pass this flag.
     */
    isCompact?: boolean;
    /** Carte inkwell da mostrare in modalità non-compact (tutte con GameCard InPlay) */
    cards: ICardData[];
    selectableInk?: boolean;
    isOpponent?: boolean;
    cardback: string;
    /** Se fornito, in versione compatta la zona è cliccabile e apre il popup con la lista (come DiscardPile) */
    trayPlayer?: string;
    /** Player ID for animation zone registration. */
    playerId?: string;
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
    playerId,
}: InkwellZoneProps) {
    const breakpoint = useBreakpointName();
    const cardPx   = breakpoint === 'xxxl' ? 80  : breakpoint === 'xxl' ? 70  : breakpoint === 'xl' ? 60  : 48;
    const pilePx   = breakpoint === 'xxxl' ? 108 : breakpoint === 'xxl' ? 94  : breakpoint === 'xl' ? 80  : 64;
    const compactW = breakpoint === 'xxxl' ? 117 : breakpoint === 'xxl' ? 103 : breakpoint === 'xl' ? 88  : 70;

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

    const zoneElRef = useRef<HTMLDivElement | null>(null);
    const composedRef = useCallback(
        (el: HTMLDivElement | null) => {
            zoneElRef.current = el;
            (dropRef as unknown as (el: HTMLDivElement | null) => void)(el);
        },
        [dropRef],
    );

    useLayoutEffect(() => {
        const el = zoneElRef.current;
        if (!el || !playerId) return;
        const key = zoneKey('inkwell', playerId);
        registerZone(key, el);
        return () => unregisterZone(key);
    }, [playerId]);

    const dropHighlight = useDropHighlight();
    useEffect(() => {
        if (isOver && canDrop && !isOpponent && dropHighlight) {
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.OTHER, INKWELL_ZONE_ID, 'ink');
            return () => dropHighlight.releaseHighlight(INKWELL_ZONE_ID);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(INKWELL_ZONE_ID);
    }, [isOver, canDrop, isOpponent, dropHighlight]);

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

    const cardbackUrl = `${CDN_ENDPOINT_CATALOG}/${cardback}`;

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
            width: isCompact ? `${compactW}px` : 'auto',
            flexShrink: isCompact ? 0 : 1,
            height: '100%',
            //minHeight: isCompact ? '60px' : 'undefined',
            alignSelf: 'stretch',
            // non-compact: bordo su tutta la zone
            ...(!isCompact && {
                border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            }),
            transition: 'border 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease',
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
            transition:
                'background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease',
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
            fontSize: '2rem',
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
            height: '100%',
            display: 'flex',
            flexWrap: 'nowrap',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingLeft: '0.5rem',
            gap: '0.35rem',
            overflow: 'hidden',
        },
        /** Pile stile DeckPile: cardback unica con numero centrale */
        pileContainer: (pileWidthPx: number) => ({
            width: `${pileWidthPx}px`,
            minWidth: 0,
            flexShrink: 1,
            flexGrow: 0,
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative' as const,
            transition: 'width 0.2s ease',
        }),
        /** Frame: landscape slot when exerted; face is centered then rotated */
        pileCardBackOuter: (exerted: boolean) => {
            const portraitW = cardPx;
            const portraitH = Math.round(cardPx * 1.4);
            return {
                position: 'relative' as const,
                width: exerted ? `${portraitH}px` : `${portraitW}px`,
                height: exerted ? `${portraitW}px` : `${portraitH}px`,
                borderRadius: '0.25rem',
                backgroundColor: '#1a1a2e',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                overflow: 'hidden',
                margin: '0',
                boxShadow: exerted ? 'inset 0 0 0 1px rgba(0,0,0,0.35)' : undefined,
                transition:
                    'width 0.2s ease, height 0.2s ease, margin 0.2s ease, box-shadow 0.2s ease',
            };
        },
        pileCardBackFace: (cardbackUrl: string, exerted: boolean) => {
            const portraitW = cardPx;
            const portraitH = Math.round(cardPx * 1.4);
            if (exerted) {
                return {
                    position: 'absolute' as const,
                    left: '50%',
                    top: '50%',
                    width: `${portraitW}px`,
                    height: `${portraitH}px`,
                    margin: 0,
                    backgroundImage: `url(${cardbackUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    transform: 'translate(-50%, -50%) rotate(90deg)',
                    filter: 'grayscale(70%) brightness(0.92)',
                    opacity: 0.88,
                    transition: 'transform 0.2s ease, filter 0.2s ease, opacity 0.2s ease',
                };
            }
            return {
                width: '100%',
                height: '100%',
                display: 'block',
                backgroundImage: `url(${cardbackUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                transform: 'none',
                filter: 'none',
                opacity: 1,
                transition: 'filter 0.2s ease, opacity 0.2s ease',
            };
        },
        pileCount: (countFontRem: number) => ({
            position: 'absolute' as const,
            fontSize: `${countFontRem}rem`,
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
            transition: 'font-size 0.2s ease',
        }),
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    const exertedTrueScale = 1 + Math.min(exertedTrue.length, 5) * 0.03;
    const exertedFalseScale = 1 + Math.min(exertedFalse.length, 5) * 0.03;
    const pileWTrue = Math.round(pilePx * exertedTrueScale);
    const pileWFalse = Math.round(pilePx * exertedFalseScale);
    const pileCountRemTrue = +(1.5 * exertedTrueScale).toFixed(3);
    const pileCountRemFalse = +(1.5 * exertedFalseScale).toFixed(3);

    return (
        <div
            ref={composedRef}
            style={{
                ...styles.inkwellZone,
                ...(showDropHighlight && {
                    border: '2px solid var(--selection-green)',
                    boxShadow: DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN,
                }),
            }}
        >
            {isCompact ? (
                <div
                    onClick={trayPlayer ? handleInkwellToggle : undefined}
                    role={trayPlayer ? 'button' : undefined}
                    aria-label={trayPlayer ? 'Show inkwell cards' : undefined}
                    style={{
                        ...((styles.inkwellCompact as unknown) as React.CSSProperties),
                        ...(trayPlayer && { cursor: 'pointer' as const }),
                    }}
                >
                    <Image
                        src={s3TokenImageURL('resource-icon')}
                        alt="Inkwell"
                        style={styles.imageStyleCompact}
                        height={48}
                        width={48}
                    />
                    <span style={styles.inkTextCompact}>
                        {available}/<span style={styles.inkTextCompact}>{total}</span>
                    </span>
                </div>
            ) : (
                <div style={styles.nonCompactRoot as React.CSSProperties}>
                    <span style={styles.nonCompactCountText as React.CSSProperties}>
                        {available}/{total}
                    </span>
                    <div style={styles.visibleCardsContainer as React.CSSProperties}>
                        {cards.length > 0 ? (
                            <>
                                {exertedTrue.length > 0 && (
                                    <div style={styles.pileContainer(pileWTrue)}>
                                        <div style={styles.pileCardBackOuter(true)}>
                                            <div style={styles.pileCardBackFace(cardbackUrl, true)} />
                                        </div>
                                        <span style={styles.pileCount(pileCountRemTrue)}>{exertedTrue.length}</span>
                                    </div>
                                )}
                                {exertedFalse.length > 0 && (
                                    <div style={styles.pileContainer(pileWFalse)}>
                                        <div style={styles.pileCardBackOuter(false)}>
                                            <div style={styles.pileCardBackFace(cardbackUrl, false)} />
                                        </div>
                                        <span style={styles.pileCount(pileCountRemFalse)}>{exertedFalse.length}</span>
                                    </div>
                                )}
                                {visibleUngroupedExertedTrue.map((card: ICardData) => (
                                    <div
                                        key={card.uuid ?? card.id}
                                        style={{ ...styles.pileCardBackOuter(true), cursor: 'pointer' }}
                                        onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) =>
                                            openPreviewForCard(e, card)
                                        }
                                        onMouseLeave={handlePreviewClose}
                                    >
                                        <div
                                            style={styles.pileCardBackFace(s3URLByCard(card, CardStyle.Plain), true)}
                                        />
                                    </div>
                                ))}
                                {visibleUngroupedExertedFalse.map((card: ICardData) => (
                                    <div
                                        key={card.uuid ?? card.id}
                                        style={{ ...styles.pileCardBackOuter(false), cursor: 'pointer' }}
                                        onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) =>
                                            openPreviewForCard(e, card)
                                        }
                                        onMouseLeave={handlePreviewClose}
                                    >
                                        <div
                                            style={styles.pileCardBackFace(s3URLByCard(card, CardStyle.Plain), false)}
                                        />
                                    </div>
                                ))}
                            </>
                        ) : (
                            <span style={styles.zonePlaceholder as React.CSSProperties}>Inkwell</span>
                        )}
                    </div>
                    {!isCompact &&
                        (visibleUngroupedExertedTrue.length > 0 || visibleUngroupedExertedFalse.length > 0) && (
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
                </div>
            )}
        </div>
    );
}

export default React.memo(InkwellZone);

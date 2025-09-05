import React from 'react';
import { Box, keyframes, Popover, PopoverOrigin, Tooltip, styled, TooltipProps, Typography, tooltipClasses } from '@mui/material';
// import Grid from '@mui/material/Grid2';
import Image from 'next/image';
import { CardStyle, ICardData, IGameCardProps } from './CardTypes';
// import CardValueAdjuster from './CardValueAdjuster';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import { getBorderColor } from './cardUtils';
import { DistributionEntry } from '@/app/_hooks/useDistributionPrompt';
import { lorcanaNumberFont } from '@/app/fonts';
import StrengthIcon from './StrengthIcon';
import WillpowerIcon from './WillpowerIcon';
import LocationMoveCostIcon from './LocationMoveCostIcon';
import zIndex from '@mui/material/styles/zIndex';
import { RiGhostLine } from 'react-icons/ri';
import { TbBackground } from 'react-icons/tb';
// import { AspectRatio, Height } from '@mui/icons-material';

const GameCard: React.FC<IGameCardProps> = ({
    card,
    onClick,
    cardStyle = CardStyle.Plain,
    subcards: _subcards = [],
    disabled = false,
    isFading = false,
}) => {
    const { sendGameMessage, connectedPlayer, getConnectedPlayerPrompt, distributionPromptData, gameState } = useGame();
    const { clearPopups } = usePopup();

    const distributeHealing = gameState?.players[connectedPlayer]?.promptState.distributeAmongTargets?.type === 'distributeHealing';
    const isOpponentEffect = gameState?.players[connectedPlayer]?.promptState.isOpponentEffect;
    // const phase = gameState?.phase;
    // const activePlayer = gameState?.players?.[connectedPlayer]?.isActionPhaseActivePlayer;

    const cardInPlayersHand = card.controllerId === connectedPlayer && card.zone === 'hand';
    const cardInOpponentsHand = card.controllerId !== connectedPlayer && card.zone === 'hand';
    const cardInOpponentsInkwellNotVisible = card.controllerId !== connectedPlayer && card.zone === 'inkwell' && !card.id;


    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [isHit, setIsHit] = React.useState<boolean>(false);
    const [isShaking, setIsShaking] = React.useState<boolean>(false);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    const cardInPlay = cardStyle === CardStyle.InPlay;

    // Track damage changes to trigger hit effect
    const prevDamageRef = React.useRef<number>(0);
    React.useEffect(() => {
        const currentDamage = card.damage || 0;
        const prevDamage = prevDamageRef.current;

        // Trigger effect when damage increases from any value (including 0)
        if (currentDamage > prevDamage && currentDamage > 0) {
            setIsHit(true);
            setIsShaking(true);

            // Reset hit effect after animation
            const hitTimer = setTimeout(() => setIsHit(false), 220);
            const shakeTimer = setTimeout(() => setIsShaking(false), 300);

            return () => {
                clearTimeout(hitTimer);
                clearTimeout(shakeTimer);
            };
        }

        // Update previous damage reference
        prevDamageRef.current = currentDamage;
    }, [card.damage]);

    // const isStolen = React.useMemo(() => {
    //     if (!(card.controllerId && card.ownerId)) {
    //         return false
    //     }
    //     return card.controllerId !== card.ownerId
    // }, [card.controllerId, card.ownerId])

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');
        if (!imageUrl) return;

        if (cardInOpponentsHand) {
            return;
        }


        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
        }, 200);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };


    const popoverConfig = (): { anchorOrigin: PopoverOrigin, transformOrigin: PopoverOrigin } => {
        if (cardInPlayersHand) {
            return {
                anchorOrigin: {
                    vertical: -5,
                    horizontal: 'center',
                },
                transformOrigin: {
                    vertical: 'bottom',
                    horizontal: 'center',
                }
            };
        }

        return {
            anchorOrigin: {
                vertical: 'center',
                horizontal: -5,
            },
            transformOrigin: {
                vertical: 'center',
                horizontal: 'right',
            }
        };
    }

    const showValueAdjuster = () => {
        const prompt = getConnectedPlayerPrompt();

        // Ensure prompt is valid and conditions are met
        if (!prompt || prompt.promptType !== 'distributeAmongTargets' || !card.selectable || !distributionPromptData) {
            return false;
        }

        const maxTargets = prompt.distributeAmongTargets.maxTargets;
        const isInDistributionData = distributionPromptData.valueDistribution.some((item: DistributionEntry) => item.uuid === card.uuid);

        // If maxTargets is defined and already reached, allow only if the card is part of the selection
        if (maxTargets && distributionPromptData.valueDistribution.length >= maxTargets && !isInDistributionData) {
            return false;
        }

        return true;
    };

    if (!card) {
        return null;
    }

    const notImplemented = (card: ICardData) => card?.hasOwnProperty('unimplemented') && card.unimplemented;


    const defaultClickFunction = () => {
        if (card.selectable) {
            sendGameMessage(['cardClicked', card.uuid]);
        }
    };

    const clickDisabled = () => {
        return showValueAdjuster() || disabled || card.selectable === false;
    }

    const handleClick = () => {
        if (clickDisabled()) {
            return;
        }
        if (getConnectedPlayerPrompt()?.selectCardMode !== 'multiple') {
            clearPopups();
        }
        (onClick || defaultClickFunction)();
    }

    const subcardClick = (subCard: ICardData) => {
        if (subCard.selectable) {
            setAnchorElement(null);
            setPreviewImage(null);
            sendGameMessage(['cardClicked', subCard.uuid]);
        }
    }

    // helper function to get the correct aspects for the upgrade cards
    // const cardUpgradebackground = (card: ICardData) => {
    //     if (!card.aspects){
    //         return null
    //     }
    //     if (card.aspects.includes('villainy') && card.aspects.length === 1) {
    //         return 'upgrade-black.png';
    //     }
    //     if (card.aspects.includes('heroism') && card.aspects.length === 1) {
    //         return 'upgrade-white.png';
    //     }
    //     switch (true) {
    //         case card.aspects.includes('aggression'):
    //             return 'upgrade-red.png';
    //         case card.aspects.includes('command'):
    //             return 'upgrade-green.png';
    //         case card.aspects.includes('cunning'):
    //             return 'upgrade-yellow.png';
    //         case card.aspects.includes('vigilance'):
    //             return 'upgrade-blue.png';
    //         default:
    //             return 'upgrade-grey.png';
    //     }
    // };
    // Filter subcards into Shields and other upgrades
    // const shieldCards = subcards.filter((subcard) => subcard.name === 'Shield');
    // const otherUpgradeCards = subcards.filter((subcard) => subcard.name !== 'Shield');
    const borderColor = getBorderColor(card, connectedPlayer, getConnectedPlayerPrompt()?.promptType, cardStyle);
    const cardCounter = card.count || 0;
    const distributionAmount = distributionPromptData?.valueDistribution.find((item: DistributionEntry) => item.uuid === card.uuid)?.amount || 0;
    // const isIndirectDamage = getConnectedPlayerPrompt()?.distributeAmongTargets?.isIndirectDamage;
    // Styles

    const holoAnimation = keyframes`
        0% {
            background-position: calc(var(--d)/sin(var(--angle))) 0;
        }
    `;
    const styles = {
        cardContainer: {
            position: 'relative',
            backgroundColor: card.keywords && card.keywords.length > 0 ? 'black' : 'transparent',
            borderRadius: '0.5rem',
            height: '100%',
            width: '100%',
            maxHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: card.exerted && (card.zone !== 'inkwell' && card.zone !== 'location') ? 'rotate(4deg)' : 'none',
            transition: 'transform 0.15s ease',
            '&:hover': {
                cursor: clickDisabled() ? 'normal' : 'pointer',
                '& .zoom-icon': {
                    opacity: 1,
                    visibility: 'visible',
                }
            },
        },
        cardImage: {
            height: '100%',
            maxWidth: '100%',
            objectFit: 'cover' as const,
            borderRadius: '0.5rem',
            objectPosition: 'bottom',
            aspectRatio: cardInPlay && card.type === 'location' ? '16 / 9' : cardInPlay ? '367 / 376' : '1 / 1.4',
            filter: card.freshInk ? 'saturate(1.5)' : card.exerted && (card.zone !== 'inkwell' && card.zone !== 'location') ? 'grayscale(70%)' : 'none',
        },
        imageWrapper: {
            height: '100%',
            overflow: cardInPlay ? 'visible' : 'hidden',
            aspectRatio: cardInPlay && card.type === 'location' ? '16 / 9' : cardInPlay ? '367 / 376' : '1 / 1.4',
        },
        card: {
            borderRadius: '0.5rem',
            height: '100%',
            border: borderColor && card.selected && card.zone !== 'hand' ? `2px solid ${borderColor}` : isOpponentEffect && card.selectable ? '2px solid rgba(198, 4, 198, 1)' : borderColor ? `2px solid ${borderColor}` : '0px solid transparent',
            boxShadow: borderColor && card.selected && card.zone !== 'hand' ? `0 0 7px 3px ${borderColor}` : 'none',
            boxSizing: 'border-box',
            display: cardInPlay ? 'grid' : 'flex',
        },
        cardHolo: {
            '--d': '400px',
            '--angle': '45deg',
            zIndex: 1,
            '&::before': {
                content: '""',
                position: 'absolute',
                width: '100%',
                aspectRatio: '367 / 376',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'repeating-linear-gradient(var(--angle), #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080 var(--d))',
                backgroundSize: 'calc(var(--d)/sin(var(--angle))) 100%',
                animation: `${holoAnimation} 10s linear infinite reverse`,
                mixBlendMode: 'exclusion',
                opacity: 0.2,
                zIndex: 1,
                borderRadius: '0.5rem',
            },
        },
        cardOverlay: {
            borderRadius: '0.5rem',
            position: 'absolute',
            width: '100%',
            height: '100%',
            filter: 'none',
            clickEvents: 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
        },
        numberFont: {
            fontSize: '1.2em',
            fontWeight: '700',
            textShadow: '0px 0px 3px black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        counterIcon: {
            position: 'absolute',
            width: '2.2rem',
            aspectRatio: '1 / 1',
            display: 'flex',
            bottom: '-5px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'white',
            clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            '&::before': {
                content: '""',
                position: 'absolute',
                top: '2px',
                left: '2px',
                right: '2px',
                bottom: '2px',
                backgroundColor: 'black',
                clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                zIndex: -1,
            },
        },
        strengthIcon: {
            position: 'absolute',
            zIndex: 10,
            aspectRatio: '1',
            height: '35%',
            display: 'flex',
            bottom: '8%',
            right: '23%',
            justifyContent: 'center',
        },
        willpowerIcon: {
            position: 'absolute',
            zIndex: 9,
            aspectRatio: '59/75',
            height: '35%',
            display: 'flex',
            bottom: '6%',
            right: '0',
            lineHeight: '1',
            alignItems: 'center',
            justifyContent: 'center',
        },
        locationMoveCostIcon: {
            position: 'absolute',
            zIndex: 9,
            aspectRatio: '59/75',
            height: '35%',
            display: 'flex',
            bottom: '6%',
            left: '0',
            lineHeight: '1',
            alignItems: 'center',
            justifyContent: 'center',
        },
        damageIcon: {
            containerType: 'size',
            position: 'absolute',
            width: '25%',
            height: '55%',
            display: 'flex',
            right: '0',
            bottom: '34%',
            background: 'linear-gradient(180deg, rgba(255, 0, 0, 0) 40.44%, rgba(255, 0, 0, 0.911111) 65%, #FF0000 102.56%)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        locationDamageIcon: {
            width: '35%',
            height: '26%',
            display: 'flex',
            right: '10%',
            bottom: '12%',
            containerType: 'size',
            position: 'absolute',
            background: 'linear-gradient(90deg, rgba(255, 0, 0, 0) 40.44%, rgba(255, 0, 0, 0.911111) 65%, #FF0000 102.56%)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        locationDamageNumber: {
            fontSize: '45cqh',
            fontWeight: '700',
            left: '16%',
            bottom: '5%',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        damageNumber: {
            fontSize: '22cqh',
            fontWeight: '700',
            position: 'relative',
            top: '20%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        // shieldContainer: {
        //     position: 'absolute',
        //     top: '-5%',
        //     right: '-4%',
        //     width: '100%',
        //     justifyContent: 'right',
        //     alignItems: 'center',
        //     columnGap: '4px'
        // },
        // shieldIcon: {
        //     width: '28%',
        //     aspectRatio: '1 / 1',
        //     backgroundSize: 'contain',
        //     backgroundRepeat: 'no-repeat',
        //     backgroundImage: `url(${s3TokenImageURL('shield-token')})`,
        // },
        upgradeIcon: {
            width: '100%',
            aspectRatio: '4.85',
            display: 'flex',
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'content-box',
        },
        upgradeName: {
            fontSize: 'clamp(4px, .65vw, 12px)',
            marginTop: '2px',
            fontWeight: '800',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            color: 'black',
            textAlign: 'center',
            userSelect: 'none'
        },
        // sentinelIcon: {
        //     position: 'absolute',
        //     width: '28%',
        //     aspectRatio: '1 / 1',
        //     top: '32%',
        //     right: '-4%',
        //     backgroundSize: 'contain',
        //     backgroundRepeat: 'no-repeat',
        //     backgroundImage: `url(${s3TokenImageURL('sentinel-icon')})`,
        //     filter: 'drop-shadow(0 6px 6px 0 #00000040)'
        // },
        freshInkIcon: {
            zIndex: 2,
            position: 'absolute',
            width: '100%',
            aspectRatio: '1',
            backgroundSize: 'contain',
            backgroundPosition: 'bottom',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'color-burn',
            opacity: '0.6',
            backgroundImage: 'url(/lorcana/game/fresh_ink.png)',
            // backgroundColor: 'rgba(0, 0, 0, 0.6)',
        },
        isHidden: {
            position: 'absolute',
            width: '28%',
            aspectRatio: '1 / 1',
            top: '-5%',
            left: '-4%',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundImage: 'url(/HiddenIcon.png)',
        },
        inLocationIcon: {
            position: 'absolute',
            width: '28%',
            top: '-5%',
            aspectRatio: '1 / 1',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundImage: 'url(/lorcana/game/castle.svg)',
        },
        keywordContainer: {
            position: 'absolute',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            flexDirection: 'column',
            height: '80%',
            width: '25%',
            bottom: '0',
            left: '0',
            gap: '0.25rem',
            zIndex: 4,
        },
        keywordBox: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            borderRadius: '0 0.375rem 0.375rem 0',
            // mixBlendMode: 'overlay',
            paddingRight: '0.2rem',
            marginLeft: '0.2rem',
            width: '100%',
            height: '25%',
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                transform: 'scale(1.3) translate(15%, 0)',
                // mixBlendMode: 'normal',
            },
        },
        keywordIcon: {
            width: '70%',
            flex:1,
            aspectRatio: '1',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            flexShrink: 0,
        },
        keywordText: {
            width: '30%',
            fontSize: '0.75rem',
            lineHeight: '100%',
            fontWeight: 600,
            color: 'white',
            // textShadow: '0 0 3px rgba(255, 255, 255, 0.8)',
        },

        loreIcon: {
            height: '25%',
            aspectRatio: '25 / 36',
            boxSizing: 'content-box',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundImage: 'url(/lorcana/game/point.png)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: card.zone === 'location' ? 'center' : 'flex-end',
        },
        loreBoxContainer: {
            display: 'flex',
            flexDirection: card.zone === 'location' ? 'row' : 'row-reverse',
            alignItems: 'center',
            justifyContent: card.zone === 'location' ? 'center' : 'end',
            position: 'absolute',
            left: 0,
            right: 0,
            height: '100%',
            margin: '0 auto',
            top: card.zone === 'location' ? 'auto' : '-40%',
            bottom: card.zone === 'location' ? '-40%' : 'auto',
        },
        loreBox: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: card.zone === 'location' ? 'center' : 'flex-end',
            position: 'relative',
            // top: card.zone === 'location' ? 'auto' : '-40%',
            // bottom: card.zone === 'location' ? '-40%' : 'auto',
            zIndex: 3,
            // width: '100%',
            height: '100%',
        },
        loreFont: {
            fontSize: '1em',
            fontWeight: '700',
            textShadow: '0px 0px 3px black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        unimplementedAlert: {
            position: 'absolute',
            top: '25%',
            left: '25%',
            display: notImplemented(card) ? 'flex' : 'none',
            backgroundImage: 'url(/not-implemented.svg)',
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            width: '50%',
            height: '50%',
        },
        damageCounter: {
            fontWeight: '800',
            fontSize: '1.9rem',
            color: 'white',
            width: '2.5rem',
            aspectRatio: '1 / 1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: distributeHealing ? 'rgba(0, 186, 255, 1)' : 'url(/token-background.svg)',
            borderRadius: distributeHealing ? '17px 8px' : '0px',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            filter: 'drop-shadow(0 4px 4px 0 #00000040)',
            textShadow: '1px 1px #00000033'
        },
        keywordDivider: {
            fontSize: '0.9rem',
            textAlign: 'center',
            color: 'white',
            width: '100%',
            borderRadius: '0 0 0.5rem 0.5rem',
            mb: '0px',
            position: 'relative',
            height: '2rem',
        },
        capturedCardsDivider: {
            fontSize: '11px',
            fontWeight: 'bold',
            textAlign: 'center',
            color: 'white',
            width: '100%',
            backgroundColor: 'black',
            mb: '0px',
            position: 'relative'
        },
        cardPreview: {
            borderRadius: '.38em',
            width: card.type === 'location' ? 'auto' : '16rem',
            height: card.type === 'location' ? '16rem' : 'auto',
            aspectRatio: card.type === 'location' ? '1.4 / 1' : '1 / 1.4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        cardImagePreview: {
            position: 'relative',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            width: '16rem',
            aspectRatio: '1 / 1.4',
            transform: card.type === 'location' ? 'rotate(90deg)' : 'none',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center center',
            backgroundImage: previewImage,

        },
        // attackIcon: {
        //     position: 'absolute',
        //     backgroundImage: 'url(/Attacking.svg)',
        //     backgroundSize: 'contain',
        //     backgroundRepeat: 'no-repeat',
        //     width: '60%',
        //     height: '10%',
        //     top: activePlayer ? '-7%' : '',
        //     bottom: !activePlayer ? '-7%' : '',
        //     left: '50%',
        //     transform: !activePlayer ? 'translate(-50%, 0) rotate(180deg)' : 'translate(-50%, 0)',
        //     zIndex: '1',
        // },
        // defendIcon: {
        //     position: 'absolute',
        //     backgroundImage: 'url(/defending.svg)',
        //     backgroundSize: 'contain',
        //     backgroundRepeat: 'no-repeat',
        //     width: '60%',
        //     height: '10%',
        //     top: !activePlayer ? '-10%' : '',
        //     bottom: activePlayer ? '-10%' : '',
        //     left: '50%',
        //     transform: !activePlayer ? 'translate(-50%, 0) rotate(180deg)' : 'translate(-50%, 0)',
        //     zIndex: '1',
        // },
        // resourceIcon: {
        //     position: 'absolute',
        //     backgroundImage: card.selected && card.zone === 'hand' && (/* phase === 'setup' ||*/ phase === 'regroup') ? 'url(/lorcana/game/resource-icon.png)' : '',
        //     backgroundSize: 'contain',
        //     backgroundRepeat: 'no-repeat',
        //     top: '20%',
        //     left: '50%',
        //     transform: 'translate(-50%, 0)',
        //     width: '40%',
        //     height: '40%',
        // },
        // ctrlText: {
        //     bottom: '0px',
        //     display: 'flex',
        //     justifySelf: 'center',
        //     width: 'fit-content',
        //     height: '2rem',
        //     color: 'white',
        //     fontSize: '1rem',
        //     fontWeight: 'bold',
        //     textShadow: `
        //         -1px -1px 0 #000,  
        //          1px -1px 0 #000,
        //         -1px  1px 0 #000,
        //          1px  1px 0 #000
        //     `
        // },
        zoomIcon: {
            position: 'absolute',
            containerType: 'size',
            display: 'flex',
            top: card.zone === 'hand' ? '0' : 'auto',
            bottom: card.zone === 'hand' ? 'auto' : '0',
            right: card.zone === 'hand' ? '0' : 'auto',
            left: card.zone === 'hand' ? 'auto' : '0',
            width: '40%',
            aspectRatio: '1',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            clipPath: card.zone === 'hand' ? 'polygon(0 0, 100% 0, 100% 100%)' : 'polygon(0 0, 0 100%, 100% 100%)',
            borderRadius: card.zone === 'hand' ? '0 0.5rem 0 0' : '0 0 0 0.5rem',
            cursor: 'pointer',
            zIndex: 2,
            opacity: 1,
            visibility: 'hidden',
            transition: 'opacity 0.2s ease, visibility 0.2s ease',
            alignItems: 'center',
            justifyContent: 'center',
            '&:hover': {
                opacity: 0.8,
            },
        },
        // Hit effect styles
        hitEffect: {
            animation: isHit ? 'hit-flash 220ms ease forwards' : 'none',
            zIndex: isHit ? 40 : 'auto',
            '&::after': {
                content: '""',
                position: 'absolute',
                inset: 0,
                borderRadius: '12px',
                background: 'rgba(188, 4, 4, 0.97)',
                mixBlendMode: 'screen',
                pointerEvents: 'none',
                animation: isHit ? 'flashFade 260ms ease' : 'none',
            },
        },
        shakeEffect: {
            animation: isShaking ? 'shake 300ms cubic-bezier(.4,.2,.8,.9)' : 'none',
        },
        fadeOutEffect: {
            animation: isFading ? 'fadeOut 500ms ease forwards' : 'none',
            pointerEvents: 'none',
        },
    }

    // Debug styles
    // console.log('Styles debug:', { isHit, isShaking, hitEffect: styles.hitEffect, shakeEffect: styles.shakeEffect });

    // Temporary function to test hit animation
    // const triggerHitTest = () => {
    //     console.log('Manually triggering hit effect');
    //     setIsHit(true);
    //     setIsShaking(true);

    //     // Reset after animation
    //     setTimeout(() => setIsHit(false), 220);
    //     setTimeout(() => setIsShaking(false), 300);
    // };


    return (
        <Box sx={{ ...styles.cardContainer, ...(isFading && styles.fadeOutEffect) }}>
            <Box
                sx={{
                    ...styles.card,
                    ...(isHit && styles.hitEffect),
                    ...(isShaking && styles.shakeEffect),
                    ...(card.isHolo && cardInPlay && styles.cardHolo),
                }}
                onClick={handleClick}
                className={`game-card ${isHit ? 'hit' : ''} ${isShaking ? 'shake' : ''} ${isFading ? 'fading' : ''}`}

                data-card-type={card.printedType}
                data-card-id={card.setId ? card.setId.set + '_' + card.setId.number : card.id}
            >
                <Box sx={styles.imageWrapper}>
                    <span>
                        <Image
                            src={s3CardImageURL(card, cardStyle)}
                            alt={`${card.printedType || 'Card'} image`}
                            width={367}
                            height={376}
                            // sizes="100vw"
                            style={styles.cardImage}
                        />
                    </span>
                </Box>
                {/* track subcards to avoid linter complaining about unused prop */}
                <Box sx={{ display: 'none' }} data-subcards-count={_subcards.length} />
                <Box sx={styles.unimplementedAlert}></Box>
                {!!distributionAmount && (
                    <Typography variant="body1" sx={styles.damageCounter}>
                        {distributionAmount}
                    </Typography>
                )}
                {cardStyle === CardStyle.Lobby && (
                    <Box sx={styles.counterIcon}>
                        <Typography sx={styles.numberFont}>{cardCounter}</Typography>
                    </Box>
                )}

                {card.freshInk && (
                    <Box sx={styles.freshInkIcon} />
                )}

                {card.hidden && (
                    <Box sx={styles.isHidden} />
                )}

                {/* {card.parentLocationId && card.zone === 'character' && (
                    <Box sx={styles.inLocationIcon} />
                )} */}

                {!!card.questValue && ['character', 'location'].includes(card.zone ?? '') && card.questValue < 4 && !card.freshInk && (
                    <Box sx={styles.loreBoxContainer}>
                        {Array.from({ length: card.questValue }).map((_, index) => {
                            const move = `${((card.questValue ?? 0) - 1) * 5 / 2 - (index * 5)}%`;
                            return (
                                <Box sx={styles.loreBox} key={index} style={card.zone === 'location' ? { left: move } : { right: `-${index * 10}%` }}>
                                    <Box sx={styles.loreIcon} />
                                </Box>
                            );
                        })}
                    </Box>
                )}

                {!!card.questValue && ['character', 'location'].includes(card.zone ?? '') && card.questValue >= 4 && !card.freshInk && (
                    <Box sx={styles.loreBoxContainer}>
                        <Box sx={styles.loreBox} style={{ width: '100%' }}>
                            <Box sx={styles.loreIcon} />
                            <Typography sx={styles.loreFont}>x{card.questValue}</Typography>
                        </Box>
                    </Box>
                )}

                {cardStyle === CardStyle.InPlay && (
                    <>
                        {/* {showValueAdjuster() && <CardValueAdjuster card={card} isIndirect={isIndirectDamage} />} */}
                        {/* <Grid direction="row" container sx={styles.shieldContainer}>
                            {shieldCards.map((shieldCard, index) => (
                                <Box
                                    key={`${card.uuid}-shield-${index}`}
                                    sx={{
                                        ...styles.shieldIcon,
                                        border: shieldCard.selectable ? `2px solid ${getBorderColor(shieldCard, connectedPlayer)}` : 'none',
                                        cursor: shieldCard.selectable ? 'pointer' : 'normal'
                                    }}
                                    onClick={() => subcardClick(shieldCard)}
                                />
                            ))}
                        </Grid> */}
                        {/* {card.sentinel && (
                            <Box sx={styles.sentinelIcon}/>
                        )} */}

                        {card.keywords
                            && card.keywords.length > 0 && (
                            <Box sx={styles.keywordContainer}>
                                {card.keywords.map(({ name: keyword, number }, index) => {
                                    switch (keyword) {
                                        case 'challenger':
                                            return <BootstrapTooltip placement='top' title={
                                                <>
                                                    <b>{`Challenger +${number}`}</b>
                                                    : While challenging this character gets +{number} Strength
                                                </>
                                            } key={index}>
                                                <Box sx={styles.keywordBox}>
                                                    <Box
                                                        sx={{
                                                            ...styles.keywordIcon,
                                                            backgroundImage: 'url(/lorcana/game/challenger.svg)'
                                                        }}
                                                    />
                                                    <Box sx={styles.keywordText}>+{number}</Box>
                                                </Box>
                                            </BootstrapTooltip>
                                        case 'bodyguard':
                                            return <BootstrapTooltip placement='top' title={
                                                <>
                                                    <b>Bodyguard</b>
                                                    : An opposing character who challenges one of your characters must choose one with <b>Bodyguard</b> (if able)
                                                </>
                                            } key={index}>
                                                <Box sx={styles.keywordBox}>
                                                    <Box
                                                        sx={{
                                                            ...styles.keywordIcon,
                                                            backgroundImage: 'url(/lorcana/game/bodyguard.svg)'
                                                        }}
                                                    />
                                                </Box>
                                            </BootstrapTooltip>
                                        case 'evasive':
                                            return <BootstrapTooltip placement='top' title={
                                                <>
                                                    <b>Evasive</b>
                                                    : Only characters with <b>Evasive</b> can challenge this character.
                                                </>
                                            } key={index}>
                                                <Box sx={styles.keywordBox}>
                                                    <Box
                                                        sx={{
                                                            ...styles.keywordIcon,
                                                            backgroundImage: 'url(/lorcana/game/evasive.svg)'
                                                        }}
                                                    />
                                                </Box>
                                            </BootstrapTooltip>
                                        default:
                                            return null;
                                    }
                                })}
                            </Box>
                        )}

                        {card.willpower !== undefined && <Box sx={styles.willpowerIcon}>
                            <WillpowerIcon variant={card.inkColors[0]} number={card.willpower || 0} holo={card.isHolo} />
                        </Box>
                        }
                        {card.strength !== undefined &&
                            <Box sx={styles.strengthIcon}>
                                <StrengthIcon variant={card.inkColors[0]} number={card.strength || 0} holo={card.isHolo} />
                            </Box>
                        }

                        { }
                        {card.moveCost !== undefined &&
                            <Box sx={styles.locationMoveCostIcon}>
                                <LocationMoveCostIcon variant={card.inkColors[0]} number={card.moveCost} />
                            </Box>
                        }
                        {Number(card.damage) > 0 && (
                            <Box sx={card.zone === 'location' ? styles.locationDamageIcon : styles.damageIcon}>
                                <Typography sx={card.zone === 'location' ? styles.locationDamageNumber : styles.damageNumber}>
                                    -{card.damage}
                                </Typography>
                            </Box>
                        )}

                    </>
                )}
            </Box>

            {/* {card.isAttacker && <Box sx={styles.attackIcon} />}
            {card.isDefender && <Box sx={styles.defendIcon} />} */}

            {/* Zoom icon - appears on CSS hover */}
            {!cardInOpponentsHand && !cardInOpponentsInkwellNotVisible && (
                <Box
                    className="zoom-icon"
                    onMouseEnter={handlePreviewOpen}
                    onMouseLeave={handlePreviewClose}
                    sx={styles.zoomIcon}
                    onClick={(event) => {
                        event.stopPropagation();
                        const imageUrl = event.currentTarget.getAttribute('data-card-url');
                        if (imageUrl) {
                            setAnchorElement(event.currentTarget);
                            setPreviewImage(`url(${imageUrl})`);
                        }
                    }}
                    data-card-url={s3CardImageURL(card)}
                >
                    <Typography sx={{
                        color: 'white',
                        fontSize: '30cqh',
                        fontWeight: 'bold',
                        lineHeight: 1,
                        position: 'absolute',
                        top: card.zone === 'hand' ? '25%' : 'auto',
                        bottom: card.zone === 'hand' ? 'auto' : '25%',
                        right: card.zone === 'hand' ? '25%' : 'auto',
                        left: card.zone === 'hand' ? 'auto' : '25%',
                    }}>
                        i
                    </Typography>
                </Box>
            )}

            <Popover
                id="mouse-over-popover"
                sx={{ pointerEvents: 'none' }}
                open={open}
                anchorEl={anchorElement}
                onClose={handlePreviewClose}
                disableRestoreFocus
                slotProps={{ paper: { sx: { backgroundColor: 'transparent', boxShadow: 'none' }, tabIndex: -1 } }}
                {...popoverConfig()}
            >
                <Box sx={styles.cardPreview} >
                    <Box sx={styles.cardImagePreview} />
                </Box>
            </Popover>

            {card.shiftedCards && card.shiftedCards.length > 0 && (
                <>

                    {card.shiftedCards.map((capturedCard: ICardData) => {
                        return (
                            <Box
                                key={`captured-${capturedCard.uuid}`}
                                sx={{
                                    ...styles.upgradeIcon,
                                    // backgroundImage: `url(${cardUpgradebackground(capturedCard)})`,
                                    cursor: capturedCard.selectable ? 'pointer' : 'normal'
                                }}
                                onClick={() => subcardClick(capturedCard)}
                                onMouseEnter={handlePreviewOpen}
                                onMouseLeave={handlePreviewClose}
                                data-card-url={s3CardImageURL({ ...capturedCard, setId: capturedCard.setId })}
                                data-card-type={capturedCard.printedType}
                                data-card-id={capturedCard.setId ? capturedCard.setId.set + '_' + capturedCard.setId.number : capturedCard.id}
                            >
                                <Typography sx={styles.keywordDivider}>
                                    Shifted
                                </Typography>
                            </Box>
                        );
                    })}
                </>
            )}



            {/* {(card.zone === 'character') && (
                <Box sx={styles.keywordDivider}>
                    {card.keywords && (
                        <>
                            {card.keywords.map((keyword) => (
                                <>{keyword}</>
                            ))}
                        </>
                    )}
                </Box>
            )} */}

        </Box>
    );
};

export default GameCard;


const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} />
))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: 500,
        // padding: '8px 12px',
        borderRadius: '0.375rem',
    },
}));
import React, { useState, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { debugBorder } from '@/app/_utils/debug';
import { useGame } from '@/app/_contexts/Game.context';
import FormattedText from '../../_sharedcomponents/FormattedText';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';


interface IMessageBoxCenterProps {
    isChatFocused: boolean;
    promptTitle: string;
    menuTitle: string;
}

const MessageBoxCenter: React.FC<IMessageBoxCenterProps> = ({ isChatFocused, promptTitle, menuTitle }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [hasOverflow, setHasOverflow] = useState(false);
    const textRef = useRef<HTMLSpanElement | null>(null);

    useEffect(() => {
        // Reset to collapsed when the menu title changes
        setIsExpanded(false);
    }, [menuTitle]);

    useEffect(() => {
        const checkOverflow = () => {
            if (!textRef.current) return;
            const element = textRef.current;

            // When expanded, we always show the button so user can collapse.
            if (isExpanded) {
                setHasOverflow(true);
                return;
            }

            // Temporarily remove maxHeight to measure the full natural content height.
            // Comparing scrollHeight to clientHeight is unreliable here due to flex layout.
            element.style.maxHeight = 'none';
            const naturalHeight = element.scrollHeight;
            element.style.maxHeight = '2.4em';

            const lineHeight = parseFloat(window.getComputedStyle(element).lineHeight);
            // Overflow if content exceeds 2 lines (1px buffer for subpixel rounding)
            setHasOverflow(naturalHeight > lineHeight * 2 + 1);
        };

        checkOverflow();
        window.addEventListener('resize', checkOverflow);
        return () => window.removeEventListener('resize', checkOverflow);
    }, [menuTitle, isExpanded]);

    const styles = {
        messageBoxStyle: {
            ...debugBorder('yellow'),
            width: '100%',
            display: 'flex',
            padding: '0.3rem 0.5rem',
            gap: '0.5rem',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            '& > *:nth-of-type(2), & > *:last-of-type': { pointerEvents: 'auto' },
            borderRadius: '0.75rem',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            boxShadow: '0 0 12px rgba(0, 0, 0, 0.6)',
            position: 'relative',
        },
        messageBoxContent: {
            flex: '1',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            pointerEvents: 'auto',
            overflow: 'hidden',
            minWidth: 0,
            opacity: 1,
            transition: 'opacity 0.25s ease',
            '&:hover': {
                opacity: 1,
            },
        },
        spacerBox: {
            width: 'min(6%, 128px)',
            flexShrink: 0,
        },
        centralPromptContainer: {
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            maxWidth: '100%',
            pointerEvents: 'auto',
        },
        promptStyle: {
            textAlign: 'center',
            fontSize: '1em',
            padding: '0.5rem',
            position: 'relative',
            overflow: 'visible',
            textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue-faded), -1px 0 var(--initiative-blue-faded), 0 1px var(--initiative-blue-faded), 0 -1px var(--initiative-blue-faded), 1px 1px var(--initiative-blue-faded), -1px -1px var(--initiative-blue-faded), 1px -1px var(--initiative-blue-faded), -1px 1px var(--initiative-blue-faded)' : '1px 0 var(--initiative-red-faded), -1px 0 var(--initiative-red-faded), 0 1px var(--initiative-red-faded), 0 -1px var(--initiative-red-faded), 1px 1px var(--initiative-red-faded), -1px -1px var(--initiative-red-faded), 1px -1px var(--initiative-red-faded), -1px 1px var(--initiative-red-faded)',
            filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue-faded))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red-faded))',
        },
        expandButton: {
            position: 'absolute' as const,
            top: '0.15rem',
            left: '0.35rem',
            zIndex: 2,
        },
    };

    return (
        <Box sx={styles.messageBoxStyle}>
            <Box sx={styles.spacerBox} />
            {hasOverflow && (
                <Box sx={styles.expandButton}>
                    <AppButton
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded((prev) => !prev);
                        }}
                        className="bg-black/70 border border-white/80 text-white shadow-[0_0_6px_rgba(0,0,0,0.7)] hover:bg-black/80"
                    >
                        {isExpanded ? <RemoveIcon fontSize="small" /> : <AddIcon fontSize="small" />}
                    </AppButton>
                </Box>
            )}
            <Box sx={styles.messageBoxContent}>
                <Box sx={styles.centralPromptContainer}>
                    <Box sx={styles.promptStyle}>
                        {(() => {
                            const textStyle = {
                                textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue-faded), -1px 0 var(--initiative-blue-faded), 0 1px var(--initiative-blue-faded), 0 -1px var(--initiative-blue-faded), 1px 1px var(--initiative-blue-faded), -1px -1px var(--initiative-blue-faded), 1px -1px var(--initiative-blue-faded), -1px 1px var(--initiative-blue-faded)' : '1px 0 var(--initiative-red-faded), -1px 0 var(--initiative-red-faded), 0 1px var(--initiative-red-faded), 0 -1px var(--initiative-red-faded), 1px 1px var(--initiative-red-faded), -1px -1px var(--initiative-red-faded), 1px -1px var(--initiative-red-faded), -1px 1px var(--initiative-red-faded)',
                                maxWidth: '100%'
                            };

                            const textSpanStyle = {
                                pointerEvents: 'auto',
                                display: 'block',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '100%',
                                lineHeight: 1.1,
                                whiteSpace: 'normal',
                                maxHeight: isExpanded ? 'none' : '2.4em', // ~2 lines when collapsed
                            };

                            return (
                                <span ref={textRef} style={textSpanStyle as React.CSSProperties}>
                                    <FormattedText text={menuTitle} style={textStyle} />
                                </span>
                            );
                        })()}
                    </Box>
                </Box>

            </Box>
            
        </Box>
    );
};

export default MessageBoxCenter;

import { useGame } from '@/app/_contexts/Game.context';
import { Menu, MenuItem } from '@mui/material';
import { useEffect, useState } from 'react';
import { DefaultPopup, PopupButton, PilePopup } from '../Popup.types';
import FormattedText from '../../FormattedText';
import { BlackTooltip } from '../../Cards/BlackTooltip';
import { usePopup } from '@/app/_contexts/Popup.context';

const MAX_TEXT_LENGTH = 50;

const truncateText = (text: string, maxLength: number): { truncated: string; isTruncated: boolean } => {
    if (text.length <= maxLength) {
        return { truncated: text, isTruncated: false };
    }
    return { truncated: text.slice(0, maxLength) + '...', isTruncated: true };
};

// Track last click position globally so we can open on the first click
let __lastClickPosition: { top: number; left: number } = { top: 0, left: 0 };
let __clickListenerAttached = false;
if (typeof window !== 'undefined' && !__clickListenerAttached) {
    window.addEventListener(
        'mousedown',
        (e: MouseEvent) => {
            __lastClickPosition = { top: e.clientY, left: e.clientX };
        },
        true
    );
    __clickListenerAttached = true;
}

interface ButtonProps {
    data: DefaultPopup;
}

interface ButtonShortcut {
    button: PopupButton;
    shortcut: string;
}

export const ListOptionPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage } = useGame();
    const { popups, closePopup } = usePopup();
    const [anchorPosition, setAnchorPosition] = useState<{ top: number; left: number } | null>(null);

    useEffect(() => {
        // Open at the position of the click that triggered this popup
        setAnchorPosition(__lastClickPosition);
    }, []);

    const styles = {
        menuItem: {
            padding: '10px',
            margin: '0',
            borderBottomLeftRadius: '0px !important',
            borderBottomRightRadius: '0px !important',
            borderTopLeftRadius: '0px !important',
            borderTopRightRadius: '0px !important',
        }
    };

    const isCancelButton = (button: PopupButton) =>
        button.text.toLowerCase().includes('cancel');

    const closeDiscardPilePopups = () => {
        popups
            .filter((popup): popup is PilePopup => popup.type === 'pile')
            .filter((popup) => Boolean(popup.isPlayableInside))
            .forEach((popup) => closePopup(popup.uuid));
    };

    const getButtonShortcut = (buttons: PopupButton[]): ButtonShortcut[] => {
        return buttons.map((button: PopupButton, index: number) => {
            const lower = button.text.toLowerCase();
            let shortcut: string | undefined;
            if (lower.includes('(sing)')) {
                shortcut = 'S';
            } else if (lower.includes('(sing together)')) {
                shortcut = 'T';
            } else if (lower.includes('quest')) {
                shortcut = 'Q';
            } else if (lower.includes('move to location')) {
                shortcut = 'L';
            } else if (lower.includes('challenge')) {
                shortcut = 'C';
            } else if (lower.includes('with shift')) {
                shortcut = 'S';
            } else if (lower.startsWith('play')) {
                shortcut = 'P';
            } else if (lower.includes('cancel')) {
                shortcut = 'Esc';
            } 
            else if (lower.includes('ink')) {
                shortcut = 'I';
            }
            else {
                shortcut = (index+1).toString();
            }
            return { button: button, shortcut: shortcut };
        }) as ButtonShortcut[];
    }

    const buttonShortcuts = getButtonShortcut(data.buttons);


    const escapeHandler = () => {
        const matched = data.buttons.find(isCancelButton);
        if (matched) {
            sendGameMessage([matched.command, matched.arg, matched.uuid]);
            setAnchorPosition(null);
        }
    }

    useEffect(() => {
        if (!anchorPosition) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key.toLowerCase();
   
            const shortcut = buttonShortcuts.find(b => b.shortcut.toLowerCase() === key);

            if (shortcut) {
                e.preventDefault();
                sendGameMessage([shortcut.button.command, shortcut.button.arg, shortcut.button.uuid]);
                setAnchorPosition(null);
                if (!isCancelButton(shortcut.button)) {
                    closeDiscardPilePopups();
                }
            }
        };
        // Use capture to intercept before MUI handles Escape
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [anchorPosition, data.buttons, sendGameMessage, buttonShortcuts]);

    return (
        <>
            <Menu
                anchorReference="anchorPosition"
                anchorPosition={anchorPosition ?? { top: 0, left: 0 }}
                open={Boolean(anchorPosition)}
                onClose={() => escapeHandler()}
                disableAutoFocusItem
                disableEnforceFocus
                disableScrollLock
                disableRestoreFocus
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                transformOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                {data.buttons.map((button: PopupButton, index: number) => {
                    const shortcut = buttonShortcuts.find(b => b.button.text === button.text)?.shortcut;

                    return (
                        <MenuItem
                            sx={styles.menuItem}
                            key={`${button.uuid}:${index}`}
                            selected={Boolean(button.selected)}
                            onClick={() => {
                                sendGameMessage([button.command, button.arg, button.uuid]);
                                setAnchorPosition(null);
                                if (!isCancelButton(button)) {
                                    closeDiscardPilePopups();
                                }
                            }}
                        >
                            {(() => {
                                const { truncated, isTruncated } = truncateText(button.text, MAX_TEXT_LENGTH);
                                const textContent = (
                                    <span style={{ marginRight: '20px' }}>
                                        <FormattedText text={truncated} />
                                    </span>
                                );
                                
                                return isTruncated ? (
                                    <BlackTooltip
                                        sx={{ left: '20px' }}
                                        title={
                                            <span style={{ whiteSpace: 'pre-wrap', display: 'block', maxWidth: '300px' }}>
                                                <FormattedText text={button.text} />
                                            </span>
                                        }
                                        placement="right"
                                    >
                                        {textContent}
                                    </BlackTooltip>
                                ) : textContent;
                            })()}
                            {shortcut && (
                                <span style={{ marginLeft: 'auto', opacity: 0.6 }}>
                                    {shortcut}
                                </span>
                            )}
                        </MenuItem>
                    );
                })}
            </Menu>
        </>
    );
};


// const FormattedText = ({ text }: { text: string }) => {
//     const parts = text.split(/(\[[^\]]+\]|<EXERT>)/g);
    
//     return (
//         <>
//             {parts.map((part, index) => {
//                 console.log(part);
//                 if (part.startsWith('[') && part.endsWith(']')) {
//                     // Text in brackets - make it bold
//                     const boldText = part.slice(1, -1);
//                     return <strong key={index}>{boldText}</strong>;
//                 } else if (part === '<EXERT>') {
//                     // Replace with Exert image
//                     return (
//                         <Image
//                             key={index}
//                             src="/lorcana/ability/Exert.svg"
//                             alt="Exert"
//                             width={20}
//                             height={20}
//                             style={{ verticalAlign: 'middle', margin: '0 2px' }}
//                         />
//                     );
//                 } else {
//                     // Regular text
//                     return <span key={index}>{part}</span>;
//                 }
//             })}
//         </>
//     );
// };
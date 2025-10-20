import { useGame } from '@/app/_contexts/Game.context';
import { Menu, MenuItem } from '@mui/material';
import { useEffect, useState } from 'react';
import { DefaultPopup, PopupButton } from '../Popup.types';
import Image from 'next/image';
import FormattedText from '../../FormattedText';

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

export const ListOptionPopupModal = ({ data }: ButtonProps) => {
    const { sendGameMessage } = useGame();
    const [anchorPosition, setAnchorPosition] = useState<{ top: number; left: number } | null>(null);

    useEffect(() => {
        // Open at the position of the click that triggered this popup
        setAnchorPosition(__lastClickPosition);
    }, []);



    const escapeHandler = () => {
        const matched = data.buttons.find(b => b.text.toLowerCase().includes('cancel'));
        if (matched) {
            sendGameMessage([matched.command, matched.arg, matched.uuid]);
            setAnchorPosition(null);
        }
    }

    useEffect(() => {
        if (!anchorPosition) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key.toLowerCase();
            let matched: PopupButton | undefined;
            if (key === 's') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('(sing)'));
            } else if (key === 't') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('(sing together)'));
            } else if (key === 'q') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('quest'));
            } else if (key === 'l') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('move to location'));
            } else if (key === 'a') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('attack'));
            }
            else if (key === 's') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('with shift'));
            }
            else if (key === 'p') {
                matched = data.buttons.find(b => b.text.toLowerCase().startsWith('play'));
            } else if (key === 'escape') {
                matched = data.buttons.find(b => b.text.toLowerCase().includes('cancel'));
            }
            if (matched) {
                e.preventDefault();
                sendGameMessage([matched.command, matched.arg, matched.uuid]);
                setAnchorPosition(null);
            }
        };
        // Use capture to intercept before MUI handles Escape
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [anchorPosition, data.buttons, sendGameMessage]);

    return (
        <>
            <Menu
                anchorReference="anchorPosition"
                anchorPosition={anchorPosition ?? { top: 0, left: 0 }}
                open={Boolean(anchorPosition)}
                onClose={() => escapeHandler()}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                transformOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                {data.buttons.map((button: PopupButton, index: number) => {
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
                    } else if (lower.includes('attack')) {
                        shortcut = 'A';
                    } else if (lower.includes('with shift')) {
                        shortcut = 'S';
                    } else if (lower.startsWith('play')) {
                        shortcut = 'P';
                    } else if (lower.includes('cancel')) {
                        shortcut = 'Esc';
                    }
                    return (
                        <MenuItem
                            key={`${button.uuid}:${index}`}
                            selected={Boolean(button.selected)}
                            onClick={() => {
                                sendGameMessage([button.command, button.arg, button.uuid]);
                                setAnchorPosition(null);
                            }}
                        >
                            <span style={{ marginRight: '10px' }}>
                                <FormattedText text={button.text} />
                            </span>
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
import { useGame } from '@/app/_contexts/Game.context';
import { useEffect, useRef, useState } from 'react';
import { DefaultPopup, PopupButton, PilePopup } from '../Popup.types';
import FormattedText from '../../FormattedText';
import { BlackTooltip } from '../../Cards/BlackTooltip';
import { usePopup } from '@/app/_contexts/Popup.context';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuShortcut,
} from '@/app/_components/ui/dropdown-menu';

const MAX_TEXT_LENGTH = 50;

const truncateText = (text: string, maxLength: number): { truncated: string; isTruncated: boolean } => {
    if (text.length <= maxLength) {
        return { truncated: text, isTruncated: false };
    }
    return { truncated: text.slice(0, maxLength) + '...', isTruncated: true };
};

// Track last click position (left or right) so we can open the menu at click position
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
    const selectedByUserRef = useRef(false);

    useEffect(() => {
        // Open at the position of the click that triggered this popup
        setAnchorPosition(__lastClickPosition);
    }, []);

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
                selectedByUserRef.current = true;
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

    // Keep last valid position so the menu doesn't jump to (0,0) when closing
    const lastPositionRef = useRef({ top: 0, left: 0 });
    if (anchorPosition) lastPositionRef.current = anchorPosition;
    const position = anchorPosition ?? lastPositionRef.current;

    return (
        <DropdownMenu
            open={Boolean(anchorPosition)}
            onOpenChange={(open) => {
                if (!open) {
                    if (!selectedByUserRef.current) escapeHandler();
                    selectedByUserRef.current = false;
                }
            }}
        >
            <DropdownMenuTrigger asChild>
                <span
                    className="fixed w-px h-px overflow-hidden"
                    style={{ left: position.left, top: position.top }}
                    aria-hidden
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                sideOffset={4}
                className="min-w-[12rem]"
                onCloseAutoFocus={(e) => e.preventDefault()}
            >
                {data.buttons.map((button: PopupButton, index: number) => {
                    const shortcut = buttonShortcuts.find(b => b.button.text === button.text)?.shortcut;

                    return (
                        <DropdownMenuItem
                            key={`${button.uuid}:${index}`}
                            data-state={button.selected ? 'checked' : undefined}
                            disabled={button.disabled}
                            onSelect={() => {
                                selectedByUserRef.current = true;
                                sendGameMessage([button.command, button.arg, button.uuid]);
                                setAnchorPosition(null);
                                if (!isCancelButton(button)) {
                                    closeDiscardPilePopups();
                                }
                            }}
                            className="flex items-center gap-2"
                        >
                            {(() => {
                                const { truncated, isTruncated } = truncateText(button.text, MAX_TEXT_LENGTH);
                                const textContent = (
                                    <span className="mr-5">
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
                                <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>
                            )}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
import { useRef, useState, useEffect } from 'react';
import { useGame } from '@/app/_contexts/Game.context';
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';
import { IChatEntry } from '@/app/_components/_sharedcomponents/Chat/ChatTypes';

/**
 * Watches game messages for new opponent playerChat entries.
 * Plays the incoming-message sound on each new one and returns
 * `shouldAnimate` = true while the chat panel is closed and there
 * is an unread message (resets as soon as the panel becomes visible).
 */
export function useOpponentChatNotification(isChatVisible: boolean) {
    const { gameState, connectedPlayer } = useGame();
    const { playIncomingMessageSound } = useSoundHandler();
    const prevLastMsgDateRef = useRef<string | undefined>(undefined);
    const isChatVisibleRef = useRef(isChatVisible);
    const isFirstRunRef = useRef(true);
    const [shouldAnimate, setShouldAnimate] = useState(false);

    isChatVisibleRef.current = isChatVisible;

    const opponentMessages = (gameState?.messages ?? []).filter((message: IChatEntry) => {
        if (Array.isArray(message.message) && message.message.length > 0) {
            const firstElement = message.message[0] as { type?: string; id?: string };
            return firstElement.type === 'playerChat' && firstElement.id !== connectedPlayer;
        }
        return false;
    });

    const lastMsgDate = opponentMessages[opponentMessages.length - 1]?.date;

    useEffect(() => {
        if (isFirstRunRef.current) {
            isFirstRunRef.current = false;
            prevLastMsgDateRef.current = lastMsgDate;
            return;
        }
        if (lastMsgDate && lastMsgDate !== prevLastMsgDateRef.current) {
            prevLastMsgDateRef.current = lastMsgDate;
            playIncomingMessageSound();
            if (!isChatVisibleRef.current) {
                setShouldAnimate(true);
            }
        }
    }, [lastMsgDate]);

    useEffect(() => {
        if (isChatVisible) {
            setShouldAnimate(false);
        }
    }, [isChatVisible]);

    return { shouldAnimate };
}

import React, { useState } from 'react';
import { Drawer } from '@mui/material';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import { IChatDrawerProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const ChatDrawer: React.FC<IChatDrawerProps> = ({ sidebarOpen, toggleSidebar, setIsFocused }) => {
    const { gameState, sendGameMessage } = useGame();
    const [chatMessage, setChatMessage] = useState('')

    const handleGameChat = () => {
        const trimmed = chatMessage.trim();
        const MAX_CHAT_MESSAGE_LENGTH = 500;
        if (!trimmed || trimmed.length > MAX_CHAT_MESSAGE_LENGTH) return; // don't send empty or overlong messages
        sendGameMessage(['chat', trimmed]);
        setChatMessage('');
    }

    // ------------------------STYLES------------------------//
    const styles = {
        drawerStyle: {
            flexShrink: 0,
            '& .MuiDrawer-paper': {
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                width: 'min(20%, 280px)',
                padding: '0.75em',
                overflow: 'hidden',
                zIndex: 1,
            },
        },
    }

    return (
        <Drawer
            anchor="right"
            open={sidebarOpen}
            variant="persistent"
            sx={styles.drawerStyle}
        >
            <Chat
                chatHistory={gameState.messages}
                chatMessage={chatMessage}
                setChatMessage={setChatMessage}
                handleChatSubmit={handleGameChat}
                setIsFocused={setIsFocused}
                chatHeadingPrefix={<ChevronRightIcon onClick={toggleSidebar} sx={{ cursor: 'pointer', color: '#fff' }} fontSize="small" />}
            />
        </Drawer>
    );
};

export default ChatDrawer;

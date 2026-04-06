import React, { useState } from 'react';
import { Drawer, Box, Typography } from '@mui/material';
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
        headerBoxStyle: {
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            height: '2.5em',
        }
    }

    

    return (
        <Drawer
            anchor="right"
            open={sidebarOpen}
            variant="persistent"
            sx={styles.drawerStyle}
        >
            <Box sx={styles.headerBoxStyle}>
                <ChevronRightIcon onClick={toggleSidebar} style={{ cursor: 'pointer' }} />
                <Typography sx={{
                    fontWeight: 'bold',
                    color: '#fff',
                    fontSize: '1.5em',
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 'max-content',
                }}>Chat</Typography>
            </Box>

            {/* Use the ChatComponent here */}
            <Chat
                chatHistory={gameState.messages}
                chatMessage={chatMessage}
                setChatMessage={setChatMessage}
                handleChatSubmit={handleGameChat}
                setIsFocused={setIsFocused}
            />
        </Drawer>
    );
};

export default ChatDrawer;

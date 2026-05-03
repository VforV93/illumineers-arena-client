'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Players from '../_components/Lobby/Players/Players';
import Deck from '../_components/Lobby/Deck/Deck';
import SetUp from '../_components/Lobby/SetUp/SetUp';
import { useGame } from '@/app/_contexts/Game.context';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppDialog } from '@/app/_components/ui/AppDialog';

const Lobby = () => {
    const pathname = usePathname();
    const isLobbyView = pathname === '/lobby';
    const { lobbyState, sendLobbyMessage, sendMessage } = useGame();
    const router = useRouter();
    const [chatMessage, setChatMessage] = useState('');
    const [isDeckOpen, setIsDeckOpen] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(true);

    useEffect(() => {
        if (lobbyState && lobbyState.gameOngoing) {
            router.push('/GameBoard');
        }
    }, [lobbyState, router]);

    if (!lobbyState) {
        return null;
    }

    const handleChatSubmit = () => {
        if (chatMessage.trim()) {
            sendLobbyMessage(['sendChatMessage', chatMessage]);
            setChatMessage('');
        }
    };

    const handleExitLobby = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    return (
        <div className="relative flex h-[100dvh] flex-col overflow-y-auto text-foreground">
            <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
                {/* Central main panel */}
                <div className="flex h-full min-h-0 flex-row gap-4">
                    <div className="flex flex-1 justify-center">
                        <div className="flex h-full w-full max-w-5xl flex-col p-4">
                        {/* Top utility bar: title + actions */}
                        <div className="mb-3 flex items-center justify-end gap-2">
                            <div className="flex gap-2">
                                <AppButton
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setIsChatOpen((prev) => !prev)}
                                    aria-pressed={isChatOpen}
                                    aria-label={isChatOpen ? 'Hide chat' : 'Show chat'}
                                >
                                    {isChatOpen ? 'Hide Chat' : 'Show Chat'}
                                </AppButton>
                                <AppButton
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={handleExitLobby}
                                    aria-label="Exit game lobby"
                                >
                                    Exit Game Lobby
                                </AppButton>
                            </div>
                        </div>

                            {/* Players on top, SetUp below */}
                            <div className="flex min-h-0 flex-1 flex-col gap-4">
                                <div className="flex-shrink-0">
                                    <Players isLobbyView={isLobbyView} />
                                </div>
                                <div className="flex min-h-0 flex-1 overflow-y-auto">
                                    <SetUp onViewDeck={() => setIsDeckOpen(true)} />
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Chat sidebar on the right */}
                    {isChatOpen && (
                        <div className="hidden h-full min-h-0 w-80 flex-col overflow-hidden rounded-[1.1em] border border-border/60 bg-black/70 p-3 backdrop-blur-[30px] md:flex">
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-muted-foreground">Lobby Chat</span>
                                <AppButton
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setIsChatOpen(false)}
                                    aria-label="Hide chat"
                                >
                                    Close
                                </AppButton>
                            </div>
                            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                                <Chat
                                    showChatHeading={false}
                                    chatHistory={lobbyState.gameChat?.messages || []}
                                    chatMessage={chatMessage}
                                    setChatMessage={setChatMessage}
                                    handleChatSubmit={handleChatSubmit}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile chat overlay */}
            {isChatOpen && (
                <div className="fixed inset-y-0 right-0 z-40 max-h-[100dvh] w-[80vw] max-w-xs overflow-hidden rounded-l-[1.1em] border border-border/60 bg-black/70 p-3 backdrop-blur-[30px] md:hidden">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-muted-foreground">Lobby Chat</span>
                        <AppButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setIsChatOpen(false)}
                            aria-label="Close chat"
                        >
                            Close
                        </AppButton>
                    </div>
                    <div className="flex h-[calc(100dvh-4rem)] min-h-0 flex-1 flex-col overflow-y-auto">
                        <Chat
                            showChatHeading={false}
                            chatHistory={lobbyState.gameChat?.messages || []}
                            chatMessage={chatMessage}
                            setChatMessage={setChatMessage}
                            handleChatSubmit={handleChatSubmit}
                        />
                    </div>
                </div>
            )}

            {/* Deck dialog */}
            <AppDialog
                open={isDeckOpen}
                onOpenChange={setIsDeckOpen}
                title="Your Deck"
                showCloseButton
                className="max-w-4xl min-w-[90vw] flex max-h-[90vh] min-h-0 flex-col overflow-hidden"
            >
                <div className="mt-4 flex min-h-0 min-w-0 flex-1 flex-col gap-4">
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                        <Deck />
                    </div>
                </div>
            </AppDialog>
        </div>
    );
};

export default Lobby;

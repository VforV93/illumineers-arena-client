'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Players from '../_components/Lobby/Players/Players';
import Deck from '../_components/Lobby/Deck/Deck';
import SetUp from '../_components/Lobby/SetUp/SetUp';
import { useGame } from '@/app/_contexts/Game.context';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import { Dialog, DialogContent } from '@/app/_components/ui/dialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const Lobby = () => {
    const pathname = usePathname();
    const isLobbyView = pathname === '/lobby';
    const { lobbyState, sendLobbyMessage } = useGame();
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

    return (
        <div className="flex h-[100dvh] flex-col overflow-hidden text-foreground">
            <div className="flex flex-1 flex-col gap-4 p-4">
                {/* Central main panel */}
                <div className="flex h-full min-h-0 flex-row gap-4">
                    <div className="flex flex-1 justify-center">
                        <div className="flex h-full w-full max-w-5xl flex-col rounded-[1.1em] border border-border/40 p-4 backdrop-blur-[20px]">
                        {/* Top utility bar: title + actions */}
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Lobby</span>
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
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setIsDeckOpen(true)}
                                    aria-label="Open deck dialog"
                                >
                                    View Deck
                                </AppButton>
                            </div>
                        </div>

                            {/* Players on top, SetUp below */}
                            <div className="flex min-h-0 flex-1 flex-col gap-4">
                                <div className="flex-shrink-0">
                                    <Players isLobbyView={isLobbyView} />
                                </div>
                                <div className="flex min-h-0 flex-1 overflow-hidden">
                                    <SetUp />
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Chat sidebar on the right */}
                    {isChatOpen && (
                        <div className="hidden h-full w-80 flex-col rounded-[1.1em] border border-border/40 bg-black/50 p-3 backdrop-blur-[30px] md:flex">
                            <div className="flex min-h-0 flex-1 flex-col">
                                <Chat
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

            {/* Floating chat button on small screens when sidebar is closed */}
            {!isChatOpen && (
                <div className="fixed right-4 top-1/2 -translate-y-1/2 md:hidden">
                    <AppButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsChatOpen(true)}
                        aria-label="Open chat sidebar"
                    >
                        Chat
                    </AppButton>
                </div>
            )}

            {/* Deck dialog */}
            <Dialog open={isDeckOpen} onOpenChange={setIsDeckOpen}>
                <DialogContent className="max-h-[85vh] w-[95vw] max-w-5xl border-1 border-border  p-4 bg-background">
                    <div className="h-[70vh] w-full">
                        <Deck />
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Lobby;

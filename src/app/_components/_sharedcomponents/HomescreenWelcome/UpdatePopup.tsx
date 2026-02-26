'use client';

import React from 'react';
import { setWelcomeUpdateMessage } from '@/app/_hooks/data/users';
import { DISCORD_LINK } from '@/app/_utils/commonStrings';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

interface WhatsNewPopupProps {
    open: boolean;
    onClose: () => void;
}

const WhatsNewPopup: React.FC<WhatsNewPopupProps> = ({ open, onClose }) => {
    const handleClose = async () => {
        await setWelcomeUpdateMessage();
        onClose();
    };

    return (
        <AppDialog
            open={open}
            // Keep the dialog non-dismissable via backdrop / ESC;
            // closing is controlled via the explicit action.
            onOpenChange={() => {}}
            title="👋 Welcome!"
            description="The site has just been released and there is still a lot of work to do—we ask for your patience while we keep improving it."
            footer={
                <div className="flex justify-end">
                    <AppButton type="button" onClick={handleClose}>
                        Got it!
                    </AppButton>
                </div>
            }
        >
            <div className="space-y-4 pt-2 text-sm text-muted-foreground">
                <p>
                    The new ❄️<span className="font-semibold">Winterspell</span> set
                    has been almost fully implemented at the card level and is
                    available to everyone right away through the{' '}
                    <span className="font-semibold">Set preview</span> format. Many
                    cards across the game are still to be implemented, so please
                    bear with us—we are prioritizing the most played cards, but you
                    can also request cards through our Discord.{' '}
                    <a
                        href={DISCORD_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline underline-offset-4 hover:text-primary/80"
                    >
                        Join us on Discord
                    </a>{' '}
                    to stay updated and share feedback.
                </p>

                <p>Here&apos;s a quick tour of the main parts of the site:</p>

                <section className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">
                        🏠 Home page
                    </h3>
                    <ul className="list-disc space-y-1 pl-5">
                        <li>
                            <span className="font-semibold">Quick Match</span> – Jump
                            into random matchmaking to play against other players
                            instantly.
                        </li>
                        <li>
                            <span className="font-semibold">Lobby</span> – Want to
                            play with a specific person? Use the lobby to create or
                            join a game with friends.
                        </li>
                    </ul>
                </section>

                <section className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">
                        🃏 Deck page
                    </h3>
                    <ul className="list-disc space-y-1 pl-5">
                        <li>
                            <span className="font-semibold">Built-in decks</span> –
                            Explore pre-built decks to get started quickly and see
                            what&apos;s possible.
                        </li>
                        <li>
                            <span className="font-semibold">Create new decks</span> –
                            Build your own custom decks from available cards.{' '}
                            <em>
                                Note: not all cards are implemented yet, but we&apos;re
                                working on it!
                            </em>
                        </li>
                    </ul>
                </section>

                <section className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">
                        📋 Unimplemented page
                    </h3>
                    <ul className="list-disc space-y-1 pl-5">
                        <li>
                            Check out the cards that will be implemented in the near
                            future. We&apos;re constantly expanding the card library!
                        </li>
                    </ul>
                </section>
            </div>
        </AppDialog>
    );
};

export default WhatsNewPopup;
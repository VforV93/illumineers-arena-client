import React from 'react';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard';

const HomePageStatsPanel: React.FC = () => {
    return (
        <AppCard className="h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground">
            <CardContent className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-semibold text-foreground">
                        Ranked Matches
                    </h2>
                    <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-amber-300">
                        Coming soon
                    </span>
                </div>
                <div className="mx-auto my-auto pt-2">
                    <p className="text-sm text-muted-foreground text-center">
                        Ranked matches and leaderboards for your competitive games are
                        currently in development and will be available in a future update.
                    </p>
                    <p className="text-xs text-muted-foreground/80 text-center pt-2">
                        Keep rocking other modes, try wild new decks, and thanks for your
                        patience while we finish crafting the ranked experience.
                    </p>
                </div>
            </CardContent>
        </AppCard>
    );
};

export default HomePageStatsPanel;


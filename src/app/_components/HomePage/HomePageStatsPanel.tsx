import React from 'react';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard';

const HomePageStatsPanel: React.FC = () => {
    return (
        <AppCard className="h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground">
            <CardContent className="p-6 space-y-4">
                <h2 className="text-2xl font-semibold text-foreground">
                    Player stats &amp; insights
                </h2>
                <p className="text-sm text-muted-foreground">
                    Detailed statistics about your games, decks, and performance will
                    appear here in a future update.
                </p>
            </CardContent>
        </AppCard>
    );
};

export default HomePageStatsPanel;


import React from 'react';
import { Card, CardContent } from '@/app/_components/ui/AppCard';
import GamesInProgress from '../_subcomponents/GamesInProgress/GamesInProgress';

const PublicGames: React.FC = () => (
    <Card className="h-full bg-black/60 backdrop-blur-[20px] border-border text-card-foreground">
        <CardContent className="flex flex-col justify-center p-6 pt-6">
            <h2 className="text-2xl font-bold text-foreground">Public Games</h2>
            <GamesInProgress />
        </CardContent>
    </Card>
);

export default PublicGames;

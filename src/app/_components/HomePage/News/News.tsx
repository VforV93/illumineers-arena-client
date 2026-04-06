import React from 'react';
import { Card, CardContent } from '@/app/_components/ui/AppCard';
import NewsItem from '../_subcomponents/NewsItem/NewsItem';
import { articles } from '@/app/_constants/mockData';

const NewsColumn: React.FC = () => (
    <div className="flex flex-col items-center h-full">
        <Card className="h-full w-full bg-black/60 backdrop-blur-[20px] border-border text-card-foreground">
            <CardContent className="p-6 pt-6">
                <h2 className="text-2xl font-bold text-foreground mb-4">News</h2>
                <div className="space-y-0">
                    {articles.map((article, index) => (
                        <React.Fragment key={index}>
                            <NewsItem article={article} />
                            {index < articles.length - 1 && (
                                <hr className="my-4 border-2 border-border" />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </CardContent>
        </Card>
    </div>
);

export default NewsColumn;

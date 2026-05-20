'use client';

import React from 'react';
import { Card, CardContent } from '@/app/_components/ui/AppCard';
import NextLink from '@/app/_components/shared/NextLink/NextLink';
import { Newspaper, ChevronRight } from 'lucide-react';
import { articles } from '@/app/_constants/mockData';
import { IArticle } from '@/app/_components/HomePage/HomePageTypes';

const PREVIEW_COUNT = 5;

function excerptFromHtml(html: string, maxLength = 120): string {
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return text.length <= maxLength ? text : `${text.slice(0, maxLength).trim()}…`;
}

interface LatestNewsSectionProps {
    /** When true, omits outer padding and max-width so the section fits in a parent row. */
    embedded?: boolean;
}

const LatestNewsSection: React.FC<LatestNewsSectionProps> = ({ embedded = false }) => {
    const tickerArticles = articles.slice(0, PREVIEW_COUNT);

    return (
        <section className={embedded ? 'w-full' : 'w-full px-4 md:px-6'} aria-label="Latest news">
            <Card className={`w-full rounded-lg bg-black/60 backdrop-blur-[20px] border border-border text-card-foreground overflow-hidden${embedded ? '' : ' max-w-6xl mx-auto'}`}>
            <CardContent className="p-3">
            <div className="flex items-center justify-between gap-4 mb-4">
                        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                            <Newspaper className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden />
                            Latest News
                        </h2>
                        <NextLink
                            href="/News"
                            className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                        >
                            View all
                            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden />
                        </NextLink>
                    </div>

                    <div className="relative overflow-hidden" aria-label="Latest news ticker">
                        <div className="news-ticker flex items-center">
                            <div className="flex items-center gap-8 pr-8">
                                {tickerArticles.map((article: IArticle, index: number) => (
                                    <NextLink
                                        key={`ticker-1-${index}`}
                                        href={`/News#news-${index}`}
                                        className="flex items-center gap-3 whitespace-nowrap text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <span className="text-xs text-muted-foreground/60">•</span>
                                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                            {article.title}
                                        </span>
                                        <span className="text-xs text-muted-foreground/80">
                                            {article.date}
                                        </span>
                                    </NextLink>
                                ))}
                            </div>
                            <div className="flex items-center gap-8 pr-8" aria-hidden="true">
                                {tickerArticles.map((article: IArticle, index: number) => (
                                    <NextLink
                                        key={`ticker-2-${index}`}
                                        href={`/News#news-${index}`}
                                        className="flex items-center gap-3 whitespace-nowrap text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <span className="text-xs text-muted-foreground/60">•</span>
                                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                            {article.title}
                                        </span>
                                        <span className="text-xs text-muted-foreground/80">
                                            {article.date}
                                        </span>
                                    </NextLink>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <style jsx>{`
                .news-ticker {
                    min-width: max-content;
                    animation: news-ticker-scroll 40s linear infinite;
                    will-change: transform;
                }

                .news-ticker:hover {
                    animation-play-state: paused;
                }

                @keyframes news-ticker-scroll {
                    0% {
                        transform: translateX(0);
                    }
                    100% {
                        transform: translateX(-50%);
                    }
                }
            `}</style>
        </section>
    );
};

export default LatestNewsSection;

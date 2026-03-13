'use client';

import React from 'react';
import { Card, CardContent } from '@/app/_components/ui/AppCard';
import NextLink from '@/app/_components/shared/NextLink/NextLink';
import { Newspaper, ChevronRight } from 'lucide-react';
import { articles } from '@/app/_constants/mockData';
import { IArticle } from '@/app/_components/HomePage/HomePageTypes';

const PREVIEW_COUNT = 2;

function excerptFromHtml(html: string, maxLength = 120): string {
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return text.length <= maxLength ? text : `${text.slice(0, maxLength).trim()}…`;
}

const LatestNewsSection: React.FC = () => (
    <section className="w-full px-4 md:px-6" aria-label="Latest news">
        <Card className="w-full max-w-6xl mx-auto rounded-lg bg-black/60 backdrop-blur-[20px] border border-border text-card-foreground">
            <CardContent className="p-4 md:p-6">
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
                <div className="divide-y divide-border">
                    {articles.slice(0, PREVIEW_COUNT).map((article: IArticle, index: number) => (
                        <article key={index} className="py-3 first:pt-0 last:pb-0">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-foreground">{article.title}</h3>
                                        <span className="text-sm text-muted-foreground">{article.date}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                        {excerptFromHtml(article.content)}
                                    </p>
                                </div>
                                <NextLink
                                    href={`/News#news-${index}`}
                                    className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 shrink-0 transition-colors"
                                >
                                    Read more
                                    <ChevronRight className="w-4 h-4 shrink-0" aria-hidden />
                                </NextLink>
                            </div>
                        </article>
                    ))}
                </div>
            </CardContent>
        </Card>
    </section>
);

export default LatestNewsSection;

'use client';

import React from 'react';
import NextLink from '@/app/_components/shared/NextLink/NextLink';
import { Newspaper } from 'lucide-react';
import { articles } from '@/app/_constants/mockData';
import { IArticle } from '@/app/_components/HomePage/HomePageTypes';
import NewsItem from '@/app/_components/HomePage/_subcomponents/NewsItem/NewsItem';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardTitle, CardContent } from '@/app/_components/ui/card';

export const NEWS_ANCHOR_PREFIX = 'news-';

const NewsPage: React.FC = () => (
    <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="shrink-0">
                    <CardTitle className="text-lg sm:text-2xl m-0 leading-tight flex items-center gap-2">
                        <Newspaper className="w-6 h-6 text-muted-foreground shrink-0" aria-hidden />
                        Latest News
                    </CardTitle>
                </CardHeader>
                {/* {articles.length > 1 && (
                    <nav className="px-6 pb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground" aria-label="Indice notizie">
                        {articles.map((article: IArticle, index: number) => (
                            <NextLink key={index} href={`#${NEWS_ANCHOR_PREFIX}${index}`} className="hover:text-foreground transition-colors">
                                {article.title}
                            </NextLink>
                        ))}
                    </nav>
                )} */}
                <div className="px-6 border-t border-border shrink-0" />
                <CardContent className="min-h-0 space-y-0 p-6 pt-6">
                    {articles.map((article: IArticle, index: number) => (
                        <React.Fragment key={index}>
                            <section
                                id={`${NEWS_ANCHOR_PREFIX}${index}`}
                                className="scroll-mt-24"
                                aria-labelledby={`news-title-${index}`}
                            >
                                <NewsItem article={article} titleId={`news-title-${index}`} />
                            </section>
                            {index < articles.length - 1 && (
                                <hr className="my-16 border-2 border-border" />
                            )}
                        </React.Fragment>
                    ))}
                </CardContent>
            </Card>
    </PageContainer>
);

export default NewsPage;

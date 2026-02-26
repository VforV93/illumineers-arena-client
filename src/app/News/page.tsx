'use client';

import React from 'react';
import NextLink from '@/app/_components/shared/NextLink/NextLink';
import { Newspaper } from 'lucide-react';
import { articles } from '@/app/_constants/mockData';
import { IArticle } from '@/app/_components/HomePage/HomePageTypes';
import NewsItem from '@/app/_components/HomePage/_subcomponents/NewsItem/NewsItem';

export const NEWS_ANCHOR_PREFIX = 'news-';

const NewsPage: React.FC = () => (
    <div
        className="relative min-h-full min-h-[100dvh] flex flex-col bg-cover bg-center"
        style={{ backgroundImage: 'url(/lorcana/default-background.webp)' }}
    >
        <div className="h-14 flex-shrink-0" aria-hidden />
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-2 md:px-6 md:pb-16 md:pt-4">
            <div className="w-full max-w-[1000px] mx-auto">
                <div className="w-full bg-black/50 backdrop-blur-md rounded-xl sm:rounded-[18px] shadow-xl text-white p-4 sm:p-6 flex flex-col">
                    <div className="flex flex-row items-center shrink-0">
                        <h1 className="text-lg sm:text-2xl font-semibold text-white m-0 leading-tight flex items-center gap-2">
                            <Newspaper className="w-6 h-6 text-white/80 shrink-0" aria-hidden />
                            Latest News
                        </h1>
                    </div>
                    <div className="my-4 border-t border-white/20 shrink-0" />
                    {articles.length > 1 && (
                        <nav className="mb-6 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/80" aria-label="Indice notizie">
                            {articles.map((article: IArticle, index: number) => (
                                <NextLink key={index} href={`#${NEWS_ANCHOR_PREFIX}${index}`} className="hover:text-white transition-colors">
                                    {article.title}
                                </NextLink>
                            ))}
                        </nav>
                    )}
                    <div className="min-h-0 space-y-8">
                        {articles.map((article: IArticle, index: number) => (
                            <section
                                key={index}
                                id={`${NEWS_ANCHOR_PREFIX}${index}`}
                                className="scroll-mt-24"
                                aria-labelledby={`news-title-${index}`}
                            >
                                <NewsItem article={article} titleId={`news-title-${index}`} />
                            </section>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default NewsPage;

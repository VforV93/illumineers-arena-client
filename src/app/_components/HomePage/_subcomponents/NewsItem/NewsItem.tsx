import React from 'react';
import { INewsItemProps } from '../../HomePageTypes';
import parse from 'html-react-parser';

const NewsItem: React.FC<INewsItemProps> = ({ article, titleId }) => (
    <article className="mt-4 first:mt-0">
        {article.image && (
            <img
                src={article.image}
                alt={article.imageAlt ?? ''}
                className="rounded-lg h-auto w-full max-h-64 object-contain"
            />
        )}
        <div className={article.image ? 'mt-4' : ''}>
            <div className="flex justify-between items-end">
                <h3 id={titleId} className="text-lg font-semibold text-foreground">{article.title}</h3>
                <span className="text-lg font-normal text-muted-foreground">{article.date}</span>
            </div>
            <hr className="my-2 border-border" />
            <div className="text-foreground news-content [&_a]:text-primary [&_a]:underline">
                {parse(article.content)}
            </div>
        </div>
    </article>
);

export default NewsItem;

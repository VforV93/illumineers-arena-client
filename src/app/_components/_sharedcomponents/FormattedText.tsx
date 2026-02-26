'use client';

import React, { CSSProperties } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface FormattedTextProps {
    text: string;
    style?: CSSProperties;
    className?: string;
}

const FormattedText: React.FC<FormattedTextProps> = ({ text, style, className }) => {
    const parts = text.split(/(\[[^\]]+\]|<EXERT>|<INK_COST>|<STRENGTH>|<LORE>|<WILLPOWER>|\n)/g);

    const content = parts.map((part, index) => {
                if (part.startsWith('[') && part.endsWith(']')) {
                    const boldText = part.slice(1, -1);
                    return <strong key={index}>{boldText}</strong>;
                }
                if (part === '<EXERT>') {
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Exert.svg"
                            alt="Exert"
                            width={20}
                            height={20}
                            className="align-middle mx-0.5 inline-block"
                            style={style}
                        />
                    );
                }
                if (part === '<INK_COST>') {
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/InkCost.svg"
                            alt="Ink Cost"
                            width={20}
                            height={20}
                            className="align-middle mx-0.5 inline-block"
                            style={style}
                        />
                    );
                }
                if (part === '<STRENGTH>') {
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Strength.svg"
                            alt="Strength"
                            width={20}
                            height={20}
                            className="align-middle mx-0.5 inline-block"
                            style={style}
                        />
                    );
                }
                if (part === '<LORE>') {
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Lore.svg"
                            alt="Lore"
                            width={20}
                            height={20}
                            className="align-middle mx-0.5 inline-block"
                            style={style}
                        />
                    );
                }
                if (part === '<WILLPOWER>') {
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Willpower.svg"
                            alt="Willpower"
                            width={20}
                            height={20}
                            className="align-middle mx-0.5 inline-block"
                            style={style}
                        />
                    );
                }
                if (part === '\n') {
                    return <br key={index} />;
                }
                return <span key={index}>{part}</span>;
            });

    if (className) {
        return <span className={cn(className)}>{content}</span>;
    }
    return <>{content}</>;
};

export default FormattedText;

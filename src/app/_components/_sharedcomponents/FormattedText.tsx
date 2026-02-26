'use client';

import React, { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export interface FormattedTextProps {
    text: string;
    style?: CSSProperties;
    className?: string;
}

/** Renders an SVG from public path with dynamic color from style.color (or currentColor). */
function SvgIcon({
    src,
    alt,
    size = 20,
    className,
    style,
}: {
    src: string;
    alt: string;
    size?: number;
    className?: string;
    style?: CSSProperties;
}) {
    const color = style?.color ?? 'currentColor';
    return (
        <span
            role="img"
            aria-label={alt}
            className={cn('inline-block align-middle mx-0.5', className)}
            style={{
                width: size,
                height: size,
                backgroundColor: color,
                WebkitMaskImage: `url(${src})`,
                maskImage: `url(${src})`,
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                ...style,
            }}
        />
    );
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
                        <SvgIcon
                            key={index}
                            src="/lorcana/ability/Exert.svg"
                            alt="Exert"
                            style={style}
                        />
                    );
                }
                if (part === '<INK_COST>') {
                    return (
                        <SvgIcon
                            key={index}
                            src="/lorcana/ability/InkCost.svg"
                            alt="Ink Cost"
                            style={style}
                        />
                    );
                }
                if (part === '<STRENGTH>') {
                    return (
                        <SvgIcon
                            key={index}
                            src="/lorcana/ability/Strength.svg"
                            alt="Strength"
                            style={style}
                        />
                    );
                }
                if (part === '<LORE>') {
                    return (
                        <SvgIcon
                            key={index}
                            src="/lorcana/ability/Lore.svg"
                            alt="Lore"
                            style={style}
                        />
                    );
                }
                if (part === '<WILLPOWER>') {
                    return (
                        <SvgIcon
                            key={index}
                            src="/lorcana/ability/Willpower.svg"
                            alt="Willpower"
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

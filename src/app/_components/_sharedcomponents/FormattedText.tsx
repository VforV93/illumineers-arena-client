'use client';

import React, { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export interface FormattedTextProps {
    text: string;
    style?: CSSProperties;
    className?: string;
}

const SYMBOL_GLYPHS: Record<string, { char: string; label: string }> = {
    '<EXERT>':     { char: '\uE617', label: 'Exert' },
    '<INK_COST>':  { char: '\uE618', label: 'Ink Cost' },
    '<LORE>':      { char: '\uE619', label: 'Lore' },
    '<STRENGTH>':  { char: '\uE61B', label: 'Strength' },
    '<WILLPOWER>': { char: '\uE61C', label: 'Willpower' },
};

function GlyphIcon({ char, label, style }: { char: string; label: string; style?: CSSProperties }) {
    return (
        <span
            role="img"
            aria-label={label}
            className="inline-block leading-none mx-0.5"
            style={{ fontFamily: 'var(--font-lorcana-glyphs)', fontSize: '1.1em', ...style }}
        >
            {char}
        </span>
    );
}

const SPLIT_PATTERN = /(\[[^\]]+\]|<EXERT>|<INK_COST>|<STRENGTH>|<LORE>|<WILLPOWER>|\n)/g;

const FormattedText: React.FC<FormattedTextProps> = ({ text, style, className }) => {
    const parts = text.split(SPLIT_PATTERN);

    const content = parts.map((part, index) => {
        if (part.startsWith('[') && part.endsWith(']')) {
            return <strong key={index}>{part.slice(1, -1)}</strong>;
        }
        const glyph = SYMBOL_GLYPHS[part];
        if (glyph) {
            return <GlyphIcon key={index} char={glyph.char} label={glyph.label} style={style} />;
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

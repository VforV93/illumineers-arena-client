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
// Tags may use relaxed spacing / casing: <ul> … <li> … </li> … </ul>
const UL_BLOCK_REGEX = /<\s*ul\s*>([\s\S]*?)<\s*\/\s*ul\s*>/gi;
const LI_ITEM_REGEX = /<\s*li\s*>([\s\S]*?)<\s*\/\s*li\s*>/gi;

function mapInlineToNodes(text: string, style: CSSProperties | undefined, keyPrefix: string): React.ReactNode[] {
    const parts = text.split(SPLIT_PATTERN);
    return parts.map((part, index) => {
        if (part.startsWith('[') && part.endsWith(']')) {
            return <strong key={`${keyPrefix}-${index}`} className="uppercase">{part.slice(1, -1)}</strong>;
        }
        const glyph = SYMBOL_GLYPHS[part];
        if (glyph) {
            return <GlyphIcon key={`${keyPrefix}-${index}`} char={glyph.char} label={glyph.label} style={style} />;
        }
        if (part === '\n') {
            return <br key={`${keyPrefix}-${index}`} />;
        }
        return <span key={`${keyPrefix}-${index}`}>{part}</span>;
    });
}

type ParseSegment = { type: 'inline'; text: string } | { type: 'ul'; items: string[] };

/**
 * Splits the string on <ul>…</ul> blocks. Each <li>…</li> becomes a list item;
 * all other text uses the usual [brackets], glyph tokens, and newlines.
 */
function segmentTextWithLists(text: string): ParseSegment[] {
    const out: ParseSegment[] = [];
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    const re = new RegExp(UL_BLOCK_REGEX.source, UL_BLOCK_REGEX.flags);
    while ((m = re.exec(text)) !== null) {
        const before = text.slice(lastIndex, m.index);
        if (before) {
            out.push({ type: 'inline', text: before });
        }
        const ulInner = m[1];
        const items: string[] = [];
        const liRe = new RegExp(LI_ITEM_REGEX.source, LI_ITEM_REGEX.flags);
        let lm: RegExpExecArray | null;
        while ((lm = liRe.exec(ulInner)) !== null) {
            items.push(lm[1]);
        }
        if (items.length) {
            out.push({ type: 'ul', items });
        } else {
            out.push({ type: 'inline', text: m[0] });
        }
        lastIndex = m.index + m[0].length;
    }
    const tail = text.slice(lastIndex);
    if (tail) {
        out.push({ type: 'inline', text: tail });
    }
    if (out.length === 0) {
        return [{ type: 'inline', text: '' }];
    }
    return out;
}

const FormattedText: React.FC<FormattedTextProps> = ({ text, style, className }) => {
    const segments = segmentTextWithLists(text);
    const hasList = segments.some((s) => s.type === 'ul');
    let partIndex = 0;
    const content = segments.map((seg) => {
        if (seg.type === 'inline') {
            const k = `t-${partIndex++}`;
            return <React.Fragment key={k}>{mapInlineToNodes(seg.text, style, k)}</React.Fragment>;
        }
        const k = `ul-${partIndex++}`;
        return (
            <ul key={k} className="my-1 list-disc pl-5 text-left [list-style-position:outside]">
                {seg.items.map((item, li) => {
                    const liKey = `${k}-li-${li}`;
                    return (
                        <li key={liKey} className="pl-0.5">
                            {mapInlineToNodes(item, style, liKey)}
                        </li>
                    );
                })}
            </ul>
        );
    });

    if (className) {
        const wrapClass = cn(className);
        if (hasList) {
            return <div className={wrapClass}>{content}</div>;
        }
        return <span className={wrapClass}>{content}</span>;
    }
    return <>{content}</>;
};

export default FormattedText;

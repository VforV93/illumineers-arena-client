'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

type KeyItem = {
    label: string;
    width?: string;
    height?: string;
    highlighted?: boolean;
    subKeys?: KeyItem[];
};

const KeyboardLayout: React.FC = () => {
    const highlightedKeys = new Set([
        'W',
        'U',
        'I',
        'A',
        'H',
        'L',
        'C',
        'M',
        'SPACE BAR',
        'ESC',
    ]);

    const row0: KeyItem[] = [
        { label: 'ESC', width: '6%' },
        { label: '', width: '88%' },
        { label: '' },
    ];
    const row1: KeyItem[] = [
        { label: '1', width: '11%' },
        { label: '2' },
        { label: '3' },
        { label: '4' },
        { label: '5' },
        { label: '6' },
        { label: '7' },
        { label: '8' },
        { label: '9' },
        { label: '0' },
        { label: '-' },
        { label: '*' },
        { label: '=' },
        { label: 'del', width: '5%' },
    ];
    const row2: KeyItem[] = [
        { label: 'Tab', width: '8%' },
        { label: 'Q' },
        { label: 'W' },
        { label: 'E' },
        { label: 'R' },
        { label: 'T' },
        { label: 'Y' },
        { label: 'U' },
        { label: 'I' },
        { label: 'O' },
        { label: 'P' },
        { label: '[' },
        { label: ']' },
        { label: '\\', width: '8%' },
    ];
    const row3: KeyItem[] = [
        { label: 'Caps', width: '11%' },
        { label: 'A' },
        { label: 'S' },
        { label: 'D' },
        { label: 'F' },
        { label: 'G' },
        { label: 'H' },
        { label: 'J' },
        { label: 'K' },
        { label: 'L' },
        { label: ';' },
        { label: "'" },
        { label: 'Enter', width: '12%' },
    ];
    const row4: KeyItem[] = [
        { label: 'Shift', width: '15%' },
        { label: 'Z' },
        { label: 'X' },
        { label: 'C' },
        { label: 'V' },
        { label: 'B' },
        { label: 'N' },
        { label: 'M' },
        { label: ',' },
        { label: '.' },
        { label: '/' },
        { label: 'Shift', width: '15%' },
    ];
    const row5: KeyItem[] = [
        { label: 'Ctrl', width: '6%' },
        { label: 'Alt', width: '6%' },
        { label: 'Cmd', width: '6%' },
        { label: 'Space Bar', width: '40%' },
        { label: 'Cmd', width: '6%' },
        { label: 'Alt', width: '6%' },
        { label: 'Fn', width: '6%' },
        { label: 'Ctrl', width: '6%' },
        { label: '←', width: '6%', height: '1.25rem' },
        {
            label: 'UpDown',
            width: '6%',
            height: '2.5rem',
            subKeys: [{ label: '↑' }, { label: '↓' }],
        },
        { label: '→', width: '6%', height: '1.25rem' },
    ];

    const rows = [row0, row1, row2, row3, row4, row5];

    const keyStyle = (
        highlighted: boolean,
        label: string,
        width?: string,
        height?: string
    ) =>
        cn(
            'flex items-center justify-center rounded border-2 cursor-pointer font-sans text-sm font-semibold',
            label === '' && 'invisible',
            highlighted
                ? 'border-black bg-gradient-to-b from-[#191A20] to-[#222226] shadow-[0_0_6px_rgba(22,192,231,0.7)] text-white'
                : 'border-[#161a1c] bg-gradient-to-b from-[#22262A] to-[#26292D] text-muted-foreground hover:border-black hover:from-[#191A20] hover:to-[#222226] hover:shadow-[0_0_6px_rgba(22,192,231,0.7)]'
        );

    return (
        <div className="inline-flex flex-col gap-2 bg-gradient-to-b from-[#374145] to-[#191919] rounded-lg p-2 shadow w-[80%] max-w-[59rem] min-w-[35rem] mb-6 h-[17rem]">
            {rows.map((row, rowIndex) => (
                <div key={`row-${rowIndex}`} className="flex gap-2">
                    {row.map((keyItem, i) => {
                        if (
                            keyItem.subKeys &&
                            keyItem.subKeys.length > 0
                        ) {
                            return (
                                <div
                                    key={i}
                                    className="flex flex-col justify-between w-[7%] h-10 rounded border-2 border-[#161a1c] font-sans cursor-pointer bg-gradient-to-b from-[#22262A] to-[#26292D]"
                                    style={{
                                        width: keyItem.width ?? '7%',
                                    }}
                                >
                                    {keyItem.subKeys.map((sub, subIndex) => {
                                        const isSubHighlighted =
                                            highlightedKeys.has(
                                                sub.label.toUpperCase()
                                            );
                                        return (
                                            <div
                                                key={`${i}-sub-${subIndex}`}
                                                className={cn(
                                                    'flex-1 flex items-center justify-center h-5 border-b border-[#161a1c] last:border-b-0',
                                                    isSubHighlighted &&
                                                        'bg-gradient-to-b from-[#191A20] to-[#222226] shadow-[0_0_6px_rgba(22,192,231,0.7)] text-white'
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'text-xs font-semibold',
                                                        isSubHighlighted
                                                            ? 'text-white'
                                                            : 'text-muted-foreground'
                                                    )}
                                                >
                                                    {sub.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            );
                        }
                        const isHighlighted = highlightedKeys.has(
                            keyItem.label.toUpperCase()
                        );
                        return (
                            <div
                                key={`${rowIndex}-${i}`}
                                className={keyStyle(
                                    isHighlighted,
                                    keyItem.label,
                                    keyItem.width,
                                    keyItem.height
                                )}
                                style={{
                                    width: keyItem.width ?? '7%',
                                    height: keyItem.height ?? '2.5rem',
                                }}
                            >
                                {keyItem.label}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};

export default KeyboardLayout;

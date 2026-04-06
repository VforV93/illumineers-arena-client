'use client';

import React, { useState } from 'react';
import { AppInput } from '@/app/_components/ui/AppInput';
import KeyboardLayout from '@/app/_components/_sharedcomponents/Preferences/_subComponents/KeyboardLayout';
import { cn } from '@/lib/utils';

const keyPadStyle =
    'bg-muted h-fit py-2 px-2 rounded mr-2 min-w-[42px] text-center text-sm font-semibold';

const shortcuts: { key: string; action: string }[] = [
    { key: 'ESC', action: 'Menu' },
    { key: 'Space Bar', action: 'Pass / End turn' },
    { key: 'U', action: 'Undo' },
    { key: 'A', action: 'Concede' },
    { key: 'L', action: 'Leader Ability / Deploy' },
    { key: 'C', action: 'Chat' },
    { key: 'M', action: 'Modal Minimize' },
    { key: 'H', action: 'History' },
    { key: 'I', action: 'Claim Initiative' },
];

function KeyboardShortcutsTab() {
    const [welcomeMessage, setWelcomeMessage] = useState('');

    return (
        <>
            <section className="mb-6">
                <KeyboardLayout />
                <div className="mt-5 grid grid-cols-[repeat(3,auto)] gap-5">
                    {shortcuts.map(({ key, action }) => (
                        <div
                            key={key}
                            className="flex flex-row items-center"
                        >
                            <div className={cn(keyPadStyle)}>{key}</div>
                            <span className="text-sm">{action}</span>
                        </div>
                    ))}
                </div>
            </section>
            <section className="mb-0">
                <hr className="mb-5 border-border" />
                <div className="flex flex-row items-center gap-2">
                    <div className={cn(keyPadStyle)}>W</div>
                    <span className="mr-2 text-sm">Welcome Message:</span>
                    <AppInput
                        type="text"
                        value={welcomeMessage}
                        onChange={(e) => setWelcomeMessage(e.target.value)}
                        placeholder="Good luck, have fun!"
                        className="w-1/2 min-w-[200px]"
                    />
                </div>
            </section>
        </>
    );
}

export default KeyboardShortcutsTab;

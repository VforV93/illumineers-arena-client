'use client';

import * as React from 'react';
import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/app/_components/ui/tabs';
import { useUser } from '@/app/_contexts/User.context';
import { cn } from '@/lib/utils';
import CurrentGameTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/CurrentGameTab';
import KeyboardShortcutsTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/KeyboardShortcutsTab';
import GameOptionsTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/GameOptionsTab';
import { IVerticalTabsProps } from '@/app/_components/_sharedcomponents/Preferences/Preferences.types';
import EndGameTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/EndGameTab';
import BlockListTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/BlockListTab';
import GeneralTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/GeneralTab';
import ProfileTab from '@/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/ProfileTab';
import SoundOptionsTab from '../PreferencesSubElementVariants/SoundOptionsTab';
import BackgroundsTab from '../PreferencesSubElementVariants/BackgroundsTab';
import KofiTab from '../PreferencesSubElementVariants/KofiTab';

export function getTabLabel(type: string): string | null {
    switch (type) {
        case 'currentGame':
            return 'Current Game';
        case 'keyboardShortcuts':
            return 'Keyboard Shortcuts';
        case 'soundOptions':
            return 'Sound';
        case 'backgrounds':
            return 'Backgrounds';
        case 'gameOptions':
            return 'Game Options';
        case 'endGame':
            return 'Current Game';
        case 'blockList':
            return 'Block List';
        case 'logout':
            return 'Log Out';
        case 'general':
            return 'General';
        case 'profile':
            return 'Profile';
        case 'kofi':
            return 'Ko-fi';
        default:
            return null;
    }
}

function renderTabContent(type: string, setHasUnsavedChanges: (v: boolean) => void) {
    switch (type) {
        case 'currentGame':
            return <CurrentGameTab />;
        case 'keyboardShortcuts':
            return <KeyboardShortcutsTab />;
        case 'soundOptions':
            return <SoundOptionsTab setHasNewChanges={setHasUnsavedChanges} />;
        case 'backgrounds':
            return <BackgroundsTab />;
        case 'gameOptions':
            return <GameOptionsTab />;
        case 'endGame':
            return <EndGameTab />;
        case 'blockList':
            return <BlockListTab />;
        case 'general':
            return <GeneralTab />;
        case 'profile':
            return <ProfileTab />;
        case 'kofi':
            return <KofiTab />;
        default:
            return <p className="text-muted-foreground">Not implemented</p>;
    }
}

function VerticalTabs({
    tabs,
    variant = 'gameBoard',
    sidebarStyle,
    contentOnly,
    value: controlledValue,
    onValueChange,
}: IVerticalTabsProps) {
    const [internalValue, setInternalValue] = useState(() => {
        const first = tabs.find((t) => t !== 'logout');
        return first ?? 'general';
    });
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const { logout } = useUser();

    const value = controlledValue ?? internalValue;
    const setValue = onValueChange ?? setInternalValue;
    const contentTabs = tabs.filter((t) => t !== 'logout');

    // Sidebar layout: only nav (SidebarContent + SidebarFooter) with sidebar tokens
    if (sidebarStyle) {
        return (
            <>
                {/* SidebarContent - scrollable nav */}
                <div className="flex-1 min-h-0 overflow-auto py-2">
                    <nav className="flex flex-col gap-1 px-2" role="tablist">
                        {contentTabs.map((tabName) => {
                            const label = getTabLabel(tabName);
                            if (!label) return null;
                            const isActive = value === tabName;
                            return (
                                <button
                                    key={tabName}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setValue(tabName)}
                                    className={cn(
                                        'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                        'hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]',
                                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sidebar-ring)]',
                                        isActive &&
                                            'bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]'
                                    )}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
                {/* SidebarFooter - Log out */}
                {tabs.includes('logout') && (
                    <div className="mt-auto border-t border-[var(--sidebar-border)] p-2">
                        <button
                            type="button"
                            onClick={logout}
                            className={cn(
                                'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                'hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sidebar-ring)]'
                            )}
                        >
                            {getTabLabel('logout')}
                        </button>
                    </div>
                )}
            </>
        );
    }

    // Content only: main area content for current tab
    if (contentOnly) {
        return (
            <div className="h-full overflow-auto p-6">
                {renderTabContent(value, setHasUnsavedChanges)}
            </div>
        );
    }

    // Legacy full layout (TabsList + TabsContent in one column)
    return (
        <div className="flex flex-1 gap-4 min-h-0">
            <Tabs value={value} onValueChange={setValue} className="flex flex-1 min-h-0">
                <TabsList className="w-[20%] min-w-[140px] flex flex-col h-auto gap-2 rounded-lg bg-muted/50 p-2 text-foreground">
                    {tabs.map((tabName) => {
                        const label = getTabLabel(tabName);
                        if (!label) return null;
                        if (tabName === 'logout') {
                            return (
                                <button
                                    key={tabName}
                                    type="button"
                                    onClick={logout}
                                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {label}
                                </button>
                            );
                        }
                        return (
                            <TabsTrigger
                                key={tabName}
                                value={tabName}
                                className="data-[state=active]:bg-primary/30 data-[state=active]:text-foreground h-14 justify-start px-3 text-left text-base font-medium"
                            >
                                {label}
                            </TabsTrigger>
                        );
                    })}
                </TabsList>
                <div className="flex-1 pl-6 overflow-y-auto min-h-0">
                    {contentTabs.map((tabName) => (
                        <TabsContent
                            key={tabName}
                            value={tabName}
                            className="mt-0 overflow-hidden focus-visible:outline-none"
                        >
                            {renderTabContent(tabName, setHasUnsavedChanges)}
                        </TabsContent>
                    ))}
                </div>
            </Tabs>
        </div>
    );
}

export default VerticalTabs;

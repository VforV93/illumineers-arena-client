'use client';

import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../tabs';
import { cn } from '@/lib/utils';

export interface TabItem {
    value: string;
    label: React.ReactNode;
    content: React.ReactNode;
}

export interface AppTabsProps {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
    tabs: TabItem[];
    className?: string;
    listClassName?: string;
    contentClassName?: string;
}

export const AppTabs: React.FC<AppTabsProps> = ({
    defaultValue,
    value,
    onValueChange,
    tabs,
    className,
    listClassName,
    contentClassName,
}) => (
    <Tabs
        defaultValue={defaultValue ?? tabs[0]?.value}
        value={value}
        onValueChange={onValueChange}
        className={cn('flex flex-col flex-1 min-h-0', className)}
    >
        <TabsList
            className={cn(
                'w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-auto min-h-9 gap-0',
                listClassName
            )}
        >
            {tabs.map((tab) => (
                <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                    {tab.label}
                </TabsTrigger>
            ))}
        </TabsList>
        {tabs.map((tab) => (
            <TabsContent
                key={tab.value}
                value={tab.value}
                className={cn('flex-1 mt-0 pt-4 focus-visible:ring-0', contentClassName)}
            >
                {tab.content}
            </TabsContent>
        ))}
    </Tabs>
);

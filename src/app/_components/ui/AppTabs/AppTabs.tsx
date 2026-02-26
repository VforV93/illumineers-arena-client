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
}

export const AppTabs: React.FC<AppTabsProps> = ({
    defaultValue,
    value,
    onValueChange,
    tabs,
    className,
    listClassName,
}) => (
    <Tabs
        defaultValue={defaultValue ?? tabs[0]?.value}
        value={value}
        onValueChange={onValueChange}
        className={cn(className)}
    >
        <TabsList className={cn(listClassName)}>
            {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                    {tab.label}
                </TabsTrigger>
            ))}
        </TabsList>
        {tabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
                {tab.content}
            </TabsContent>
        ))}
    </Tabs>
);

import type { Meta, StoryObj } from '@storybook/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';

const meta: Meta<typeof Tabs> = {
    title: 'UI/Tabs',
    component: Tabs,
};

export default meta;

type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
    render: () => (
        <Tabs defaultValue="tab1" className="w-[400px]">
            <TabsList>
                <TabsTrigger value="tab1">Tab 1</TabsTrigger>
                <TabsTrigger value="tab2">Tab 2</TabsTrigger>
                <TabsTrigger value="tab3">Tab 3</TabsTrigger>
            </TabsList>
            <TabsContent value="tab1">
                <p className="text-sm">Content for tab 1.</p>
            </TabsContent>
            <TabsContent value="tab2">
                <p className="text-sm">Content for tab 2.</p>
            </TabsContent>
            <TabsContent value="tab3">
                <p className="text-sm">Content for tab 3.</p>
            </TabsContent>
        </Tabs>
    ),
};

export const WithCards: Story = {
    render: () => (
        <Tabs defaultValue="account" className="w-[400px]">
            <TabsList>
                <TabsTrigger value="account">Account</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="account">
                <Card>
                    <CardHeader>
                        <CardTitle>Account</CardTitle>
                        <CardDescription>Manage your account.</CardDescription>
                    </CardHeader>
                    <CardContent>Account content.</CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="settings">
                <Card>
                    <CardHeader>
                        <CardTitle>Settings</CardTitle>
                        <CardDescription>App settings.</CardDescription>
                    </CardHeader>
                    <CardContent>Settings content.</CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    ),
};

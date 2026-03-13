import type { Meta, StoryObj } from '@storybook/react';
import { AppTabs } from './AppTabs';

const meta: Meta<typeof AppTabs> = {
    title: 'UI/AppTabs',
    component: AppTabs,
};

export default meta;

type Story = StoryObj<typeof AppTabs>;

export const Default: Story = {
    args: {
        tabs: [
            { value: 'overview', label: 'Overview', content: <p>Overview content</p> },
            { value: 'settings', label: 'Settings', content: <p>Settings content</p> },
            { value: 'security', label: 'Security', content: <p>Security content</p> },
        ],
    },
};

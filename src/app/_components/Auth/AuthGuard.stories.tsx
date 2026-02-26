import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import AuthGuard from './AuthGuard';

const meta: Meta<typeof AuthGuard> = {
    title: 'Auth/AuthGuard',
    component: AuthGuard,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof AuthGuard>;

export const WithChildren: Story = {
    args: {
        children: (
            <div className="p-8 text-foreground">
                Protected content (AuthGuard passes through when authenticated).
            </div>
        ),
    },
};

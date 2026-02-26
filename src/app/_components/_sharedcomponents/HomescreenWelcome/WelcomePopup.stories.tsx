import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import WelcomePopup from './WelcomePopup';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const withProviders = (Story: React.ComponentType) => (
    <SessionProvider>
        <QueryClientProvider client={queryClient}>
            <Story />
        </QueryClientProvider>
    </SessionProvider>
);

const meta: Meta<typeof WelcomePopup> = {
    title: 'SharedComponents/HomescreenWelcome/WelcomePopup',
    component: WelcomePopup,
    parameters: {
        layout: 'centered',
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof WelcomePopup>;

function WelcomePopupDemo() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <AppButton variant="primary" onClick={() => setOpen(true)}>
                Show welcome popup
            </AppButton>
            <WelcomePopup open={open} onClose={() => setOpen(false)} />
        </>
    );
}

export const Interactive: Story = {
    render: () => <WelcomePopupDemo />,
};

export const Open: Story = {
    args: {
        open: true,
        onClose: () => {},
    },
};


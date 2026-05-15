import type { Meta, StoryObj } from '@storybook/react';
import { ConnectionStatusBanner } from './ConnectionStatusBanner';

const meta: Meta<typeof ConnectionStatusBanner> = {
    title: 'SharedComponents/ConnectionStatusBanner',
    component: ConnectionStatusBanner,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof ConnectionStatusBanner>;

export const LowLatency: Story = {
    args: {
        latencyMs: 350,
        connectionStatus: 'connected',
    },
};

export const HighLatency: Story = {
    args: {
        latencyMs: 900,
        connectionStatus: 'connected',
    },
};

export const Reconnecting: Story = {
    args: {
        latencyMs: null,
        connectionStatus: 'reconnecting',
    },
};

import type { Meta, StoryObj } from '@storybook/react';
import { ReconnectingOverlay } from './ReconnectingOverlay';

const meta: Meta<typeof ReconnectingOverlay> = {
    title: 'SharedComponents/ReconnectingOverlay',
    component: ReconnectingOverlay,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof ReconnectingOverlay>;

export const Active: Story = {
    render: () => (
        <div
            style={{
                width: '100vw',
                height: '100vh',
                background: 'linear-gradient(135deg, #1a2a1a 0%, #0a1a2a 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '1.5rem' }}>Game board behind overlay</span>
            <ReconnectingOverlay connectionStatus="reconnecting" onTimeout={() => {}} />
        </div>
    ),
};

export const Connected: Story = {
    render: () => (
        <div
            style={{
                width: '100vw',
                height: '100vh',
                background: 'linear-gradient(135deg, #1a2a1a 0%, #0a1a2a 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '1.5rem' }}>
                Overlay hidden — connection is healthy
            </span>
            <ReconnectingOverlay connectionStatus="connected" onTimeout={() => {}} />
        </div>
    ),
};

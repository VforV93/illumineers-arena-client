import type { Meta, StoryObj } from '@storybook/react';
import KeyboardLayout from './KeyboardLayout';

const meta: Meta<typeof KeyboardLayout> = {
    title: 'SharedComponents/Preferences/KeyboardLayout',
    component: KeyboardLayout,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof KeyboardLayout>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-3xl">
            <KeyboardLayout />
        </div>
    ),
};

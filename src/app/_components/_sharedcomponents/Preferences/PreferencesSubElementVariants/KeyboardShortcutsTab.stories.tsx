import type { Meta, StoryObj } from '@storybook/react';
import KeyboardShortcutsTab from './KeyboardShortcutsTab';

const meta: Meta<typeof KeyboardShortcutsTab> = {
    title: 'SharedComponents/Preferences/KeyboardShortcutsTab',
    component: KeyboardShortcutsTab,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof KeyboardShortcutsTab>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-2xl">
            <KeyboardShortcutsTab />
        </div>
    ),
};

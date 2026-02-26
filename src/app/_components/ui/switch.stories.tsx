import type { Meta, StoryObj } from '@storybook/react';
import { Switch } from './switch';

const meta: Meta<typeof Switch> = {
    title: 'UI/Switch',
    component: Switch,
};

export default meta;

type Story = StoryObj<typeof Switch>;

export const Unchecked: Story = {};

export const Checked: Story = {
    args: {
        checked: true,
    },
};

export const WithLabel: Story = {
    render: () => (
        <div className="flex items-center gap-2">
            <Switch id="airplane" />
            <label htmlFor="airplane" className="text-sm font-medium">
                Airplane mode
            </label>
        </div>
    ),
};

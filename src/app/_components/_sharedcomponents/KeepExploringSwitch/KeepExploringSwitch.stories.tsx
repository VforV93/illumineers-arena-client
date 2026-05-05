import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import KeepExploringSwitch from './KeepExploringSwitch';

const meta: Meta<typeof KeepExploringSwitch> = {
    title: 'SharedComponents/KeepExploringSwitch',
    component: KeepExploringSwitch,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof KeepExploringSwitch>;

function StatefulDemo(args: { disabled?: boolean }) {
    const [checked, setChecked] = useState(true);
    return (
        <KeepExploringSwitch
            checked={checked}
            onCheckedChange={setChecked}
            disabled={args.disabled}
        />
    );
}

export const Default: Story = {
    render: () => <StatefulDemo />,
};

export const Disabled: Story = {
    render: () => <StatefulDemo disabled />,
};

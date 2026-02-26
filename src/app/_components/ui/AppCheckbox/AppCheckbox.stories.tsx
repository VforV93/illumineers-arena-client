import type { Meta, StoryObj } from '@storybook/react';
import { AppCheckbox } from './AppCheckbox';

const meta: Meta<typeof AppCheckbox> = {
    title: 'UI/AppCheckbox',
    component: AppCheckbox,
};

export default meta;

type Story = StoryObj<typeof AppCheckbox>;

export const Default: Story = {
    args: {
        label: 'Accept terms',
    },
};

export const WithDescription: Story = {
    args: {
        label: 'Subscribe to newsletter',
        description: 'We will send you updates and news.',
    },
};

export const Checked: Story = {
    args: {
        label: 'Checked',
        defaultChecked: true,
    },
};

export const Disabled: Story = {
    args: {
        label: 'Disabled',
        disabled: true,
    },
};

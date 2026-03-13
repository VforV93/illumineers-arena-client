import type { Meta, StoryObj } from '@storybook/react';
import { AppButton } from './AppButton';

const meta: Meta<typeof AppButton> = {
    title: 'UI/AppButton',
    component: AppButton,
    args: {
        children: 'App button',
    },
};

export default meta;

type Story = StoryObj<typeof AppButton>;

export const Primary: Story = {
    args: {
        variant: 'primary',
    },
};

export const Secondary: Story = {
    args: {
        variant: 'secondary',
    },
};

export const Danger: Story = {
    args: {
        variant: 'danger',
    },
};

export const Ghost: Story = {
    args: {
        variant: 'ghost',
    },
};


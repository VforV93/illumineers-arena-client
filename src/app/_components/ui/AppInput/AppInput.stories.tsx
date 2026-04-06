import type { Meta, StoryObj } from '@storybook/react';
import { AppInput } from './AppInput';

const meta: Meta<typeof AppInput> = {
    title: 'UI/AppInput',
    component: AppInput,
};

export default meta;

type Story = StoryObj<typeof AppInput>;

export const Default: Story = {
    args: {
        placeholder: 'Enter text...',
    },
};

export const WithLabel: Story = {
    args: {
        label: 'Deck title',
        placeholder: 'My deck',
    },
};

export const WithHelperText: Story = {
    args: {
        label: 'Deck list',
        placeholder: 'Paste deck list or JSON',
        helperText: 'Paste from Dreamborn.ink or paste deck JSON.',
    },
};

export const WithError: Story = {
    args: {
        label: 'Username',
        placeholder: 'username',
        errorMessage: 'This field is required.',
        defaultValue: '',
    },
};

export const NotFullWidth: Story = {
    args: {
        label: 'Short field',
        placeholder: 'Narrow',
        fullWidth: false,
    },
};

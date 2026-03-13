import type { Meta, StoryObj } from '@storybook/react';
import { AppTextarea } from './AppTextarea';

const meta: Meta<typeof AppTextarea> = {
    title: 'UI/AppTextarea',
    component: AppTextarea,
};

export default meta;

type Story = StoryObj<typeof AppTextarea>;

export const Default: Story = {
    args: {
        placeholder: 'Enter text...',
        rows: 4,
    },
};

export const WithLabel: Story = {
    args: {
        label: 'Deck list',
        placeholder: '4 Belle - Accomplished Mystic ...',
        rows: 6,
    },
};

export const WithHelperText: Story = {
    args: {
        label: 'Notes',
        placeholder: 'Optional notes',
        helperText: 'Paste from Dreamborn.ink or paste deck JSON.',
        rows: 4,
    },
};

export const WithError: Story = {
    args: {
        label: 'Description',
        placeholder: 'Describe...',
        errorMessage: 'Must be at least 10 characters.',
        rows: 4,
    },
};

export const NotFullWidth: Story = {
    args: {
        label: 'Short text',
        placeholder: 'Narrow',
        fullWidth: false,
        rows: 3,
    },
};

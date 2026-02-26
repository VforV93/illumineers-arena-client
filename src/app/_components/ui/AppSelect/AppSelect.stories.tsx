import type { Meta, StoryObj } from '@storybook/react';
import { AppSelect } from './AppSelect';

const meta: Meta<typeof AppSelect> = {
    title: 'UI/AppSelect',
    component: AppSelect,
};

export default meta;

type Story = StoryObj<typeof AppSelect>;

export const Default: Story = {
    args: {
        placeholder: 'Choose an option',
        options: [
            { value: 'a', label: 'Option A' },
            { value: 'b', label: 'Option B' },
            { value: 'c', label: 'Option C' },
        ],
    },
};

export const WithValue: Story = {
    args: {
        value: 'b',
        placeholder: 'Choose an option',
        options: [
            { value: 'a', label: 'Option A' },
            { value: 'b', label: 'Option B' },
            { value: 'c', label: 'Option C' },
        ],
    },
};

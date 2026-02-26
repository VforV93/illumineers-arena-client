import type { Meta, StoryObj } from '@storybook/react';
import { AppCard } from './AppCard';
import { AppButton } from '../AppButton/AppButton';

const meta: Meta<typeof AppCard> = {
    title: 'UI/AppCard',
    component: AppCard,
};

export default meta;

type Story = StoryObj<typeof AppCard>;

export const Default: Story = {
    args: {
        title: 'Card title',
        description: 'Optional description text for the card.',
        children: (
            <p className="text-sm text-slate-600 dark:text-slate-400">
                Card body content goes here.
            </p>
        ),
        footer: (
            <AppButton variant="primary" size="sm">
                Action
            </AppButton>
        ),
    },
};

export const TitleOnly: Story = {
    args: {
        title: 'Simple card',
        children: <p>Content without description or footer.</p>,
    },
};

export const NoHeader: Story = {
    args: {
        children: (
            <p>Card with only body content, no title or footer.</p>
        ),
    },
};

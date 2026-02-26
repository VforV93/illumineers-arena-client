import type { Meta, StoryObj } from '@storybook/react';
import NextLinkComponent from './NextLink';

const meta: Meta<typeof NextLinkComponent> = {
    title: 'Shared/NextLink',
    component: NextLinkComponent,
    args: {
        href: '#',
        children: 'NextLink',
    },
};

export default meta;

type Story = StoryObj<typeof NextLinkComponent>;

export const Default: Story = {
    args: {
        href: '#',
        children: 'Link text',
    },
};

export const StyledAsNavLink: Story = {
    args: {
        href: '#',
        children: 'Decks',
        className:
            'font-semibold text-base py-2 px-2 no-underline text-white hover:text-[#e3caa8]',
    },
    parameters: {
        backgrounds: { default: 'dark' },
    },
};

export const ExternalLink: Story = {
    args: {
        href: 'https://example.com',
        target: '_blank',
        rel: 'noopener noreferrer',
        children: 'External link',
    },
};

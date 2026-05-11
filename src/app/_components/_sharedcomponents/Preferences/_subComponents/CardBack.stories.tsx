import type { Meta, StoryObj } from '@storybook/react';
import CardBack from './CardBack';

const meta: Meta<typeof CardBack> = {
    title: 'SharedComponents/Preferences/CardBack',
    component: CardBack,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof CardBack>;

const defaultImage = '/lorcana/cardback/default/lorcana.webp';

export const Default: Story = {
    args: {
        image: defaultImage,
        source: 'Default',
    },
};

export const Selected: Story = {
    args: {
        image: defaultImage,
        source: 'Default',
        selected: true,
    },
};

export const Disabled: Story = {
    args: {
        image: defaultImage,
        source: 'Legendary',
        disabled: true,
    },
};

export const WithClick: Story = {
    args: {
        image: defaultImage,
        source: 'Default',
        onClick: () => console.log('Card back clicked'),
    },
};

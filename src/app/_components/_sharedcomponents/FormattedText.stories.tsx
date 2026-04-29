import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import FormattedText from './FormattedText';

const meta: Meta<typeof FormattedText> = {
    title: 'SharedComponents/FormattedText',
    component: FormattedText,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof FormattedText>;

export const Plain: Story = {
    args: {
        text: 'This is plain text with no special tokens.',
    },
};

export const BoldBrackets: Story = {
    args: {
        text: 'Play a character with [Challenger] to challenge.',
    },
};

export const WithIcons: Story = {
    args: {
        text: 'Cost: <INK_COST> 3. Strength: <STRENGTH> 2. Lore: <LORE> 1. Exert: <EXERT>. Willpower: <WILLPOWER> 3.',
    },
};

export const Mixed: Story = {
    args: {
        text: 'You may [Exert] this character.\n<EXERT>: Gain 1 <LORE>.',
    },
};

export const CustomClass: Story = {
    args: {
        text: 'Styled with <STRENGTH> and <WILLPOWER>.',
        className: 'text-lg text-muted-foreground',
    },
};

export const UnorderedList: Story = {
    args: {
        text:
            'Before list.\n<ul><li>First item with [bold].</li><li>Second: <STRENGTH> 2 and <LORE> 1.</li></ul>After list.',
    },
};

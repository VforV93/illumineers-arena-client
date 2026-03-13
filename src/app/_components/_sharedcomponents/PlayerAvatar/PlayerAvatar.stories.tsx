import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import PlayerAvatar from './PlayerAvatar';
import { Role } from '@/app/_utils/roleUtils';

const meta: Meta<typeof PlayerAvatar> = {
    title: 'SharedComponents/PlayerAvatar',
    component: PlayerAvatar,
    parameters: {
        layout: 'centered',
    },
    argTypes: {
        role: {
            control: 'select',
            options: Object.values(Role),
        },
    },
};

export default meta;

type Story = StoryObj<typeof PlayerAvatar>;

export const Default: Story = {
    args: {
        avatar: 'common/1',
        size: 80,
        borderSize: 4,
        role: Role.Common,
    },
};

export const Legendary: Story = {
    args: {
        avatar: 'common/2',
        size: 64,
        role: Role.Legendary,
    },
};

export const EmptyAvatar: Story = {
    args: {
        avatar: undefined,
        size: 80,
        role: Role.Common,
    },
};

export const SmallSize: Story = {
    args: {
        avatar: 'common/1',
        size: 40,
        borderSize: 2,
        role: Role.Enchanted,
    },
};

export const CustomSize: Story = {
    args: {
        avatar: 'common/1',
        size: '6rem',
        borderSize: '3px',
        role: Role.Iconic,
    },
};

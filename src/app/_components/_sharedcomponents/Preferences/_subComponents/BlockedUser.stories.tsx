import type { Meta, StoryObj } from '@storybook/react';
import BlockedUser from './BlockedUser';

const meta: Meta<typeof BlockedUser> = {
    title: 'SharedComponents/Preferences/BlockedUser',
    component: BlockedUser,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof BlockedUser>;

export const Default: Story = {
    args: { username: 'NastyPlayer32' },
};

export const LongUsername: Story = {
    args: { username: 'VeryLongUsernameThatMightWrap' },
};

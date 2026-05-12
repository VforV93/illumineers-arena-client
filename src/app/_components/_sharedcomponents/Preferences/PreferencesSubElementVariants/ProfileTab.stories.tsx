import type { Meta, StoryObj } from '@storybook/react';
import ProfileTab from './ProfileTab';

const meta: Meta<typeof ProfileTab> = {
    title: 'SharedComponents/Preferences/ProfileTab',
    component: ProfileTab,
    parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof ProfileTab>;
export const Default: Story = {};

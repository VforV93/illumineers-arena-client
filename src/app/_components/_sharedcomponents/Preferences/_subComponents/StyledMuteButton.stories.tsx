import type { Meta, StoryObj } from '@storybook/react';
import StyledMuteButton from './StyledMuteButton';

const meta: Meta<typeof StyledMuteButton> = {
    title: 'SharedComponents/Preferences/StyledMuteButton',
    component: StyledMuteButton,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof StyledMuteButton>;

export const Unmuted: Story = {
    args: { defaultChecked: false },
};

export const Muted: Story = {
    args: { defaultChecked: true },
};

export const Disabled: Story = {
    args: { defaultChecked: false, disabled: true },
};

export const WithCallback: Story = {
    args: {
        defaultChecked: false,
        onChange: (muted) => console.log('Muted:', muted),
    },
};

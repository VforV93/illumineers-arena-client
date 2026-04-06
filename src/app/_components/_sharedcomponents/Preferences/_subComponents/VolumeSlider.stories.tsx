import type { Meta, StoryObj } from '@storybook/react';
import VolumeSlider from './VolumeSlider';

const meta: Meta<typeof VolumeSlider> = {
    title: 'SharedComponents/Preferences/VolumeSlider',
    component: VolumeSlider,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof VolumeSlider>;

export const Default: Story = {
    args: {
        label: 'Game Volume',
        description: 'Adjust the volume of all game sounds.',
        defaultValue: 75,
    },
};

export const AtZero: Story = {
    args: {
        label: 'Game Volume',
        description: 'Adjust the volume of all game sounds.',
        defaultValue: 0,
    },
};

export const Disabled: Story = {
    args: {
        label: 'Game Volume',
        description: 'Volume is disabled when mute is on.',
        defaultValue: 50,
        disabled: true,
    },
};

export const WithCallbacks: Story = {
    args: {
        label: 'Game Volume',
        description: 'Adjust the volume.',
        defaultValue: 60,
        onChange: (v) => console.log('Change:', v),
        onChangeCommitted: (v) => console.log('Committed:', v),
    },
};

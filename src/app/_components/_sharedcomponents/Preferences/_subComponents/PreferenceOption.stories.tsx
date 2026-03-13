import type { Meta, StoryObj } from '@storybook/react';
import PreferenceOptionWithIcon from './PreferenceOption';

const meta: Meta<typeof PreferenceOptionWithIcon> = {
    title: 'SharedComponents/Preferences/PreferenceOption',
    component: PreferenceOptionWithIcon,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof PreferenceOptionWithIcon>;

export const Checkbox: Story = {
    args: {
        option: 'Dynamic Scaling (beta)',
        optionDescription: 'UI elements adjust dynamically to the viewport.',
        iconType: 'checkbox',
    },
};

export const CheckboxChecked: Story = {
    args: {
        option: 'Mute',
        optionDescription: 'Remove all in-game sounds.',
        iconType: 'checkbox',
        defaultChecked: true,
    },
};

export const MuteIcon: Story = {
    args: {
        option: 'Card & Button Clicks',
        optionDescription: 'Sound when clicking on cards, buttons and prompts.',
        iconType: 'mute',
    },
};

export const MuteIconChecked: Story = {
    args: {
        option: 'Mute',
        optionDescription: 'Remove all in-game sounds.',
        iconType: 'mute',
        defaultChecked: true,
    },
};

export const Disabled: Story = {
    args: {
        option: 'Disabled option',
        optionDescription: 'This option is not available.',
        iconType: 'checkbox',
        disabled: true,
    },
};

import type { Meta, StoryObj } from '@storybook/react';
import PreferenceCheckbox from './PreferenceCheckbox';

const meta: Meta<typeof PreferenceCheckbox> = {
    title: 'SharedComponents/Preferences/PreferenceCheckbox',
    component: PreferenceCheckbox,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof PreferenceCheckbox>;

export const Unchecked: Story = {
    args: { defaultChecked: false },
};

export const Checked: Story = {
    args: { defaultChecked: true },
};

export const Disabled: Story = {
    args: { defaultChecked: false, disabled: true },
};

export const DisabledChecked: Story = {
    args: { defaultChecked: true, disabled: true },
};

export const WithCallback: Story = {
    args: {
        defaultChecked: false,
        onChange: (checked) => console.log('Checked:', checked),
    },
};

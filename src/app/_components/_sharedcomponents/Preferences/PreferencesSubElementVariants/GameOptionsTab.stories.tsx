import type { Meta, StoryObj } from '@storybook/react';
import GameOptionsTab from './GameOptionsTab';

const meta: Meta<typeof GameOptionsTab> = {
    title: 'SharedComponents/Preferences/GameOptionsTab',
    component: GameOptionsTab,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof GameOptionsTab>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-xl">
            <GameOptionsTab />
        </div>
    ),
};

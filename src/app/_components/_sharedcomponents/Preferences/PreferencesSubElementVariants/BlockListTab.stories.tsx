import type { Meta, StoryObj } from '@storybook/react';
import BlockListTab from './BlockListTab';

const meta: Meta<typeof BlockListTab> = {
    title: 'SharedComponents/Preferences/BlockListTab',
    component: BlockListTab,
    parameters: { layout: 'centered' },
};

export default meta;

type Story = StoryObj<typeof BlockListTab>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-md">
            <BlockListTab />
        </div>
    ),
};

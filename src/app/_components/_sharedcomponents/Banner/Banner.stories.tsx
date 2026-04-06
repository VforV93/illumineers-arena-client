import type { Meta, StoryObj } from '@storybook/react';
import LorcanaBanner from './Banner';

const meta: Meta<typeof LorcanaBanner> = {
    title: 'SharedComponents/Banner',
    component: LorcanaBanner,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof LorcanaBanner>;

export const Default: Story = {
    render: () => (
        <div className="relative min-h-[320px]">
            <LorcanaBanner />
            <div className="pt-[320px] px-4">
                <p className="text-muted-foreground">Page content below the banner.</p>
            </div>
        </div>
    ),
};

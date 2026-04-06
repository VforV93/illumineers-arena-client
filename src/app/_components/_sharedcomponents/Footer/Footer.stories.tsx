import type { Meta, StoryObj } from '@storybook/react';
import Footer from './Footer';

const meta: Meta<typeof Footer> = {
    title: 'SharedComponents/Footer',
    component: Footer,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof Footer>;

export const Default: Story = {
    render: () => (
        <div className="relative min-h-[240px]">
            <div className="p-4">Page content above the footer.</div>
            <Footer />
        </div>
    ),
};

export const InLayout: Story = {
    render: () => (
        <div className="relative min-h-[100vh] flex flex-col">
            <main className="flex-1 p-6">
                <p className="text-muted-foreground">
                    Main content area. Footer stays at bottom of container.
                </p>
            </main>
            <Footer />
        </div>
    ),
};

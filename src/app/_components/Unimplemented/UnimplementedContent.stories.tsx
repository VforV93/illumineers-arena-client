import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { UnimplementedContent } from './UnimplementedContent';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const withProviders = (Story: React.ComponentType) => (
    <QueryClientProvider client={queryClient}>
        <div className="h-[600px] w-full">
            <Story />
        </div>
    </QueryClientProvider>
);

const meta: Meta<typeof UnimplementedContent> = {
    title: 'Components/Unimplemented/UnimplementedContent',
    component: UnimplementedContent,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof UnimplementedContent>;

export const Default: Story = {
    render: () => <UnimplementedContent />,
};

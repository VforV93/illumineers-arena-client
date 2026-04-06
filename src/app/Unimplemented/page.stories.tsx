import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { withPageLayout } from '../../../.storybook/decorators/withPageLayout';
import UnimplementedPage from './page';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const withProviders = (Story: React.ComponentType) => (
    <QueryClientProvider client={queryClient}>
        <Story />
    </QueryClientProvider>
);

const meta: Meta<typeof UnimplementedPage> = {
    title: 'Pages/Unimplemented',
    component: UnimplementedPage,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [withProviders, withPageLayout],
};

export default meta;

type Story = StoryObj<typeof UnimplementedPage>;

export const Default: Story = {
    render: () => <UnimplementedPage />,
};

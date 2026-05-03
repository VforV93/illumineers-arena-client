import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import HomePageStatsPanel from './HomePageStatsPanel';
import { RankTier } from '@/app/_constants/rankingTypes';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeQueryClient(rankingData: Record<string, unknown> | null = null) {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    // Pre-populate the ranking query cache so the component renders without
    // firing a real network request.
    qc.setQueryData(['ranking'], { success: true, ranking: rankingData });

    // Pre-populate the decks query cache with an empty list.
    qc.setQueryData(['decks', 'list', undefined], []);

    return qc;
}

const withProviders = (queryClient: QueryClient) =>
    function ProviderDecorator(Story: React.ComponentType) {
        return (
            <SessionProvider>
                <QueryClientProvider client={queryClient}>
                    <div className="w-full max-w-md p-4">
                        <Story />
                    </div>
                </QueryClientProvider>
            </SessionProvider>
        );
    };

// ---------------------------------------------------------------------------
// Meta
// ---------------------------------------------------------------------------

const meta: Meta<typeof HomePageStatsPanel> = {
    title: 'HomePage/HomePageStatsPanel',
    component: HomePageStatsPanel,
    parameters: {
        layout: 'centered',
        nextjs: {
            appDirectory: true,
            navigation: { pathname: '/' },
        },
    },
};

export default meta;
type Story = StoryObj<typeof HomePageStatsPanel>;

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------

/**
 * New player — no ranking entry for the current queue key.
 * Shows the default Ink Initiate I state.
 */
export const NoRankingData: Story = {
    decorators: [withProviders(makeQueryClient(null))],
    render: () => <HomePageStatsPanel />,
};

/**
 * Player is in Ink Initiate II with 45 points.
 */
export const InkInitiateII: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    rating: 1450,
                    tier: RankTier.InkInitiate,
                    subTier: 2,
                    points: 45,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Player has reached Glimmer Caller III.
 */
export const GlimmerCallerIII: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    rating: 1530,
                    tier: RankTier.GlimmerCaller,
                    subTier: 3,
                    points: 270,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Player has reached Master Illumineer (no sub-tier, progress bar full).
 */
export const MasterIllumineer: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    rating: 1800,
                    tier: RankTier.MasterIllumineer,
                    subTier: null,
                    points: 1600,
                    isMasterIllumineer: true,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Loading state — ranking query is not yet resolved.
 * Achieved by using a fresh client with no pre-seeded cache and no network.
 */
export const Loading: Story = {
    decorators: [
        withProviders(
            (() => {
                const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
                qc.setQueryData(['decks', 'list', undefined], []);
                // Intentionally leave ranking cache empty to trigger the loading skeleton.
                return qc;
            })()
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

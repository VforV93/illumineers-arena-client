import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import HomePageStatsPanel from './HomePageStatsPanel';
import { RankTier, type IRankingTierConfig } from '@/app/_constants/rankingTypes';
import { QueueProvider } from '@/app/_contexts/Queue.context';

// ---------------------------------------------------------------------------
// Storybook-only mock tier config.
// Storybook is offline and cannot call the backend, so the React Query cache
// must be pre-seeded with fixture data or the panel shows a loading skeleton
// forever. This object does NOT affect the production app — the real app
// always receives tierConfig from GET /get-ranking.
// ---------------------------------------------------------------------------

const MOCK_TIER_CONFIG: IRankingTierConfig = {
    version: 1,
    isActive: true,
    tierProgression: [
        { tier: RankTier.InkInitiate,     subTier: 1,    pointsThreshold: 0,    winPoints: 10, lossPoints: 0,   canDeRank: false, hasStreakBonus: true  },
        { tier: RankTier.InkInitiate,     subTier: 2,    pointsThreshold: 30,   winPoints: 10, lossPoints: 0,   canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.InkInitiate,     subTier: 3,    pointsThreshold: 60,   winPoints: 10, lossPoints: 0,   canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.InkInitiate,     subTier: 4,    pointsThreshold: 110,  winPoints: 10, lossPoints: 0,   canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.GlimmerCaller,   subTier: 1,    pointsThreshold: 160,  winPoints: 10, lossPoints: -5,  canDeRank: false, hasStreakBonus: true  },
        { tier: RankTier.GlimmerCaller,   subTier: 2,    pointsThreshold: 210,  winPoints: 10, lossPoints: -5,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.GlimmerCaller,   subTier: 3,    pointsThreshold: 260,  winPoints: 10, lossPoints: -5,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.GlimmerCaller,   subTier: 4,    pointsThreshold: 320,  winPoints: 10, lossPoints: -5,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.LoreSeeker,      subTier: 1,    pointsThreshold: 385,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.LoreSeeker,      subTier: 2,    pointsThreshold: 455,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.LoreSeeker,      subTier: 3,    pointsThreshold: 530,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.LoreSeeker,      subTier: 4,    pointsThreshold: 650,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
        { tier: RankTier.IlluminaryAdept, subTier: 1,    pointsThreshold: 770,  winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
        { tier: RankTier.IlluminaryAdept, subTier: 2,    pointsThreshold: 920,  winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
        { tier: RankTier.IlluminaryAdept, subTier: 3,    pointsThreshold: 1070, winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
        { tier: RankTier.IlluminaryAdept, subTier: 4,    pointsThreshold: 1300, winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
        { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550, winPoints: 0, lossPoints: 0,   canDeRank: false, hasStreakBonus: false },
    ],
    streakBonuses: [
        { consecutiveWins: 2, bonusPoints: 3 },
        { consecutiveWins: 3, bonusPoints: 6 },
        { consecutiveWins: 4, bonusPoints: 9 },
        { consecutiveWins: 5, bonusPoints: 12 },
    ],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeQueryClient(
    rankingData: Record<string, unknown> | null = null,
    tierConfig: IRankingTierConfig = MOCK_TIER_CONFIG,
) {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    // Pre-populate the ranking query cache so the component renders without
    // firing a real network request. Always include tierConfig so the panel
    // renders fully instead of showing the loading skeleton.
    qc.setQueryData(['ranking'], { success: true, ranking: rankingData, tierConfig });

    // Pre-populate the decks query cache with an empty list.
    qc.setQueryData(['decks', 'list', undefined], []);

    return qc;
}

const withProviders = (queryClient: QueryClient) =>
    function ProviderDecorator(Story: React.ComponentType) {
        return (
            <SessionProvider>
                <QueryClientProvider client={queryClient}>
                    <QueueProvider>
                        <div className="w-full max-w-md p-4">
                            <Story />
                        </div>
                    </QueueProvider>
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
 * Ranked season is inactive — queue disabled, next-season messaging shown.
 */
export const InactiveSeason: Story = {
    decorators: [
        withProviders(
            makeQueryClient(
                {
                    'Ranked:core:bestOfOne': {
                        tier: RankTier.GlimmerCaller,
                        subTier: 2,
                        points: 220,
                        winStreak: 1,
                        wins: 12,
                        losses: 8,
                        draws: 0,
                    },
                },
                { ...MOCK_TIER_CONFIG, isActive: false },
            )
        ),
    ],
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
                    tier: RankTier.InkInitiate,
                    subTier: 2,
                    points: 45,
                    winStreak: 0,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Player is in Ink Initiate III with a 3-win streak.
 */
export const InkInitiateIIIWithStreak: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    tier: RankTier.InkInitiate,
                    subTier: 3,
                    points: 78,
                    winStreak: 3,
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
                    tier: RankTier.GlimmerCaller,
                    subTier: 3,
                    points: 270,
                    winStreak: 1,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Player has reached Lore Seeker II.
 */
export const LoReSeekerII: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    tier: RankTier.LoreSeeker,
                    subTier: 2,
                    points: 470,
                    winStreak: 0,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Player has reached Illuminary Adept III (no streak bonus at this tier).
 */
export const IlluminaryAdeptIII: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    tier: RankTier.IlluminaryAdept,
                    subTier: 3,
                    points: 1100,
                    winStreak: 0,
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
 * Player with win/loss/draw record — shows the win rate row.
 * Uses Glimmer Caller III with 12 wins, 8 losses, and 1 draw.
 */
export const WithWinRate: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    tier: RankTier.GlimmerCaller,
                    subTier: 3,
                    points: 270,
                    winStreak: 2,
                    wins: 12,
                    losses: 8,
                    draws: 1,
                },
            })
        ),
    ],
    render: () => <HomePageStatsPanel />,
};

/**
 * Master Illumineer with a win/loss record — shows win rate without streak UI.
 */
export const MasterIllumineerWithWinRate: Story = {
    decorators: [
        withProviders(
            makeQueryClient({
                'Ranked:core:bestOfOne': {
                    tier: RankTier.MasterIllumineer,
                    subTier: null,
                    points: 1600,
                    isMasterIllumineer: true,
                    wins: 30,
                    losses: 10,
                    draws: 0,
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

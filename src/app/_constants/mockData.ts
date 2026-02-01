import { IArticle } from '@/app/_components/HomePage/HomePageTypes';
import { s3ImageURL } from '../_utils/s3Utils';
import { DISCORD_LINK } from '../_utils/commonStrings';

export interface IRoleBenefits {
    role: string;
    benefits: string[];
}

export const roleBenefits: Record<string, IRoleBenefits> = {
    'Common': {
        role: 'Common',
        benefits: [
            'Access to all basic game features',
            'Standard deck building capabilities',
            'Participate in public/private matches',
        ],
    },
   'Legendary': {
        role: 'Legendary',
        benefits: [
            'All Common benefits',
            'More avatar profile images',
            'Cardback (Sleeves)',
            'Legendary avatar border',
            // 'Playmat',
        ],
    },
    'Enchanted': {
        role: 'Enchanted',
        benefits: [
            'All Legendary benefits',
            'Promo/Epic/Enchanted/Iconic artwork',
            'Enchanted avatar border',
            // 'Playmat (Full Art)',
            // ' Companion'
        ],
    },
    // 'Iconic': {
    //     role: 'Iconic',
    //     benefits: [
    //         'All Enchanted benefits',
    //         'Iconic badge(forever)',
    //         'Exclusive avatar profile image(forever)',
    //         'Special recognition in community',
    //     ],
    // },
};

export const articles: IArticle[] = [
    {
        title: '👋 Welcome, Beta Tester!',
        content: `
            <p>Thank you for joining us in beta! Your feedback and testing will help us improve the platform and create the best experience possible. Here's a quick virtual tour to get you started:</p>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🏠 Home Page</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>Quick Match</strong> – Jump into random matchmaking to play against other players instantly.</li>
                <li style="margin-bottom: 6px;"><strong>Lobby</strong> – Want to play with a specific person? Use the lobby to create or join a game with friends.</li>
            </ul>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🃏 Deck Page</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>Built-in Decks</strong> – Explore pre-built decks to get started quickly and see what's possible.</li>
                <li style="margin-bottom: 6px;"><strong>Create New Decks</strong> – Build your own custom decks from available cards. <em>Note: Not all cards are implemented yet, but we're working on it!</em></li>
            </ul>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>📋 Unimplemented Page</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;">Check out the cards that will be implemented in the near future. We're constantly expanding the card library!</li>
            </ul>
            <p style="margin-bottom:0;"><a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Join our Discord to see the full announcement and for the latest progress updates and timelines</a>. 
        `,
        date: '16/01/2026'
        // image: s3ImageURL('lorcana/ui/news1.webp'),
        // imageAlt: 'Welcome, Beta Tester!',
    },
    // {
    //     title: 'First Chapter is here!',
    //     content: `
    //         <p>We are excited to announce the implementation of the very first set: <i>First Chapter</i>! This marks an important milestone as we begin bringing official cards into the game and expanding the available card pool for all players.</p>
    //         <p>More cards and features will be added over time, so stay tuned for future updates as we continue to build and improve the platform.</p>
    //         <p>We appreciate your support and patience as we work to make <i>Ilumineers Arena</i> the best it can be!</p>

    //     <p style="margin-bottom:0;"><a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Join our Discord to see the full announcement and for the latest progress updates and timelines</a>. 
    //       `,
    //     // If you have coding experience, we are always open to new contributors. Info on how to help out can also be found on <a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Discord</a>.</p>

    //     date: '7/14/25',
    //     image: s3ImageURL('lorcana/ui/news1.webp'),
    //     imageAlt: 'First Chapter is here!',
    // },
];
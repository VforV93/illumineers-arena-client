import { IArticle } from '@/app/_components/HomePage/HomePageTypes';
import { s3ImageURL } from '../_utils/s3Utils';
import { DISCORD_LINK, REQUEST_CARD_LINK } from '../_utils/commonStrings';
import { Role } from '../_utils/roleUtils';

export interface IRoleBenefits {
    role: Role;
    benefits: string[];
}

export const roleBenefits: Record<string, IRoleBenefits> = {
    'Common': {
        role: Role.Common,
        benefits: [
            'Access to all basic game features — Play matches, build decks, and use the full game client with no restrictions.',
            'Standard deck building capabilities — Create and edit decks using the complete card pool.',
            'Participate in public and private matches — Join open games or invite friends with a link for private duels.',
        ],
    },
    'Legendary': {
        role: Role.Legendary,
        benefits: [
            'All Common benefits — Everything from the Common tier is included.',
            'More avatar profile images — Unlock a wider selection of profile pictures to represent you in the arena.',
            'More Cardbacks (Sleeves) — Choose from additional sleeve designs to customize how your cards looks on the table.',
            'Legendary avatar border — A golden border around your avatar to show your Legendary status.',
        ],
    },
    'Enchanted': {
        role: Role.Enchanted,
        benefits: [
            'All Legendary benefits — Everything from the Legendary tier is included.',
            'Promo, Epic, Enchanted & Iconic artwork — Use alternate and premium card art variants in your decks and collection, included special ✨ holographic effect in enchanted and iconic cards!',
            'Enchanted avatar border — A violet border around your avatar to show your Enchanted status.',
        ],
    },
    // 'Iconic': {
    //     role: Role.Iconic,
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
        title: 'Attack of the Vine! is coming to Illumineers Arena!',
        content: `
            <p style="color: #B4DCEB;">A dangerous, invasive vine is spreading across the Inklands — and it's up to you to stop it! <strong>Attack of the Vine!</strong>, the 13th set of Disney Lorcana, is launching soon and will be coming to Illumineers Arena!</p>

            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🌿 What's Attack of the Vine?</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>A botanical menace</strong> – An invasive vine is sprouting threats of all kinds, trapping glimmers and creating leafy plant-based duplicates called <strong>Vinelings</strong>.</li>
                <li style="margin-bottom: 6px;"><strong>New Vineling cards</strong> – The vine has replicated your favourite characters as plant versions, each with special abilities when played alongside Floodborn glimmers.</li>
                <li style="margin-bottom: 6px;"><strong>Teamwork mechanics</strong> – New <strong>Shift abilities</strong> let you combine two character glimmers in battle, rewarding cooperative strategies to take down the vine threat.</li>
                <li style="margin-bottom: 6px;"><strong>Pulp poster Enchanted cards</strong> – Enchanted cards feature stunning dynamic artwork styled after classic <strong>1950s–1970s pulp movie posters</strong>.</li>
            </ul>

            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🎬 Featured Disney Characters</strong></p>
            <p style="color: #B4DCEB;">The set brings together characters from <strong>Monsters, Inc.</strong>, <strong>Turning Red</strong>, <strong>Up</strong>, <strong>Winnie the Pooh</strong>, and <strong>Lilo & Stitch</strong> — all united to fight back against the vine!</p>

            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>📅 Release Dates</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>Prerelease:</strong> July 17, 2026</li>
                <li style="margin-bottom: 0;"><strong>Official Release:</strong> July 24, 2026</li>
            </ul>

            <p style="color: #B4DCEB; margin-top: 1rem;">Stay tuned — we'll keep you updated as we work on implementing Attack of the Vine! cards. As always, use the <strong>"Report Bug"</strong> button in-match if you spot anything unexpected, and check the <a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Discord</a> for the latest news!</p>
        `,
        date: '09/07/2026',
        image: s3ImageURL('lorcana/ui/attack_vine.webp'),
        imageAlt: 'Attack of the Vine! - The 13th Set of Disney Lorcana',
    },
    {
        title: "Introducing Quick Undo: Undo Your Last Move!",
   
        content: `
            <p style="color: #B4DCEB;">Made a misclick? <strong>Quick undo</strong> lets you roll back your last action during a match. Here is how it works in Illumineers Arena:</p>

            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>🔄 One free undo per match</strong> – Every player gets <strong>one free undo</strong> each match. Use it anytime — no approval needed.</li>
                <li style="margin-bottom: 6px;"><strong>🤝 Further undos need approval</strong> – After your free undo, any additional undo must be <strong>accepted by your opponent</strong>. They will see a prompt to allow or deny the request.</li>
                <li style="margin-bottom: 6px;"><strong>🚫 Blocking undo for the match</strong> – If undo requests are denied or abused, your opponent can <strong>block undo for the rest of the match</strong> to prevent spamming.</li>
                <li style="margin-bottom: 0;"><strong>❓ The orange ? badge</strong> – In the game sidebar, an undo button with an orange <span style="display: inline-flex; align-items: center; justify-content: center; margin: 0 0.15rem; height: 0.9rem; min-width: 0.9rem; padding: 0 0.2rem; border-radius: 9999px; background-color: #f36a06; font-size: 0.55rem; font-weight: 700; line-height: 1; color: #fff;" aria-hidden="true">?</span> badge means your opponent must <strong>confirm</strong> before the undo happens.</li>
            </ul>
            <img
                src="/lorcana/ui/undo.webp"
                alt="Quick undo button in the game sidebar"
                style="display: block; width: 100%; max-height: 6rem; object-fit: contain; border-radius: 0.5rem; margin: 0 0 1rem;"
            />
        `,
        date: '20/05/2026',
    },
    {
        title: 'Wilds Unknown is here!',
        content: `
            <p>Pack your bags and prepare for an extraordinary expedition! We're thrilled to announce that <strong>Wilds Unknown</strong>, the 12th set of Disney Lorcana, is now <strong>fully implemented and playable</strong> on Illumineers Arena!</p>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🌿 What's New in Wilds Unknown</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>200+ New Cards</strong> – Brave treacherous terrains with an expansive new card collection featuring beloved Disney and Pixar characters.</li>
                <li style="margin-bottom: 6px;"><strong>Pixar Glimmers Debut</strong> – For the first time ever, Pixar glimmers arrive in the realm! Toy Story's Woody, Buzz Lightyear, Bo Peep, and Bullseye lead the charge alongside more Pixar favorites.</li>
                <li style="margin-bottom: 6px;"><strong>Brave Characters</strong> – Merida, Elinor, Fergus, Hamish, Hubert, and Harris from the Scottish highlands join the adventure, ready to take aim at victory.</li>
                <li style="margin-bottom: 6px;"><strong>Lore Nouveau Enchanted Cards</strong> – Enchanted cards in this set feature a stunning illustrated art style blending adventure and gorgeous design.</li>
                <li style="margin-bottom: 6px;"><strong>Stick Together</strong> – A brand new gameplay theme where glimmers of all shapes must traverse together through dangerous biomes to get back home.</li>
            </ul>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🎮 How to Play</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;">All Wilds Unknown cards are available to all players immediately.</li>
                <li style="margin-bottom: 6px;">Build new decks with Wilds Unknown cards in the Deck Builder.</li>
            </ul>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>⚠️ Important Notice</strong></p>
            <p style="color: #B4DCEB;">Since these cards are brand new to the platform, we appreciate your <strong>patience</strong> as we work through any issues. If you encounter any bugs or unexpected behavior while playing with Wilds Unknown cards, please use the <strong>"Report Bug"</strong> button in the top corner during your match. Your reports help us tremendously in improving the game experience for everyone!</p>

            <p style="color: #B4DCEB;">Although Wilds Unknown is almost complete, we're well aware that many cards are still missing. If you're eager to try new decks with cards that aren't available yet, you can use the <a target="_blank" href="${REQUEST_CARD_LINK}" style="color:lightblue;">#request-card</a> channel on our Discord to help us decide which card to implement first. We'll do our best to release it as soon as possible.</p>

            <p style="margin-bottom:0;"><a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Join our Discord for discussions, deck building tips, and community events</a>!</p>
        `,
        date: '08/05/2026',
        image: s3ImageURL('lorcana/ui/wild_unknown.webp'),
        imageAlt: 'Wilds Unknown - The 12th Set of Disney Lorcana',
    },
    {
        title: 'A Fresh Look: Illumineers Arena Gets a Complete Visual Overhaul!',
        content: `
            <p>We're excited to announce a <strong>full graphic restyling</strong> of Illumineers Arena! The entire interface has been rethought from the ground up to deliver a <strong>more modern</strong>, cleaner experience that <strong>adapts better</strong> to how you play.</p>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>📱 Built Mobile-First, Mobile-Friendly</strong></p>
            <p style="color: #B4DCEB;">Every screen, every component, and every interaction has been designed with <strong>mobile in mind</strong>. Whether you're on a phone, tablet, or desktop, the Arena now feels native to your device: touch-friendly controls, readable layouts, and smooth navigation that works everywhere. No more pinching or squinting — the experience is <strong>fully mobile friendly</strong> from deck building to the final lore count.</p>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>✨ Modern & Adaptive</strong></p>
            <p style="color: #B4DCEB;">The new design isn't just a coat of paint. We've <strong>entirely rethought</strong> the layout, typography, and visual hierarchy so the app feels contemporary and easy to use. Everything is built to <strong>adapt better</strong> to different screen sizes and orientations, so your experience stays consistent and enjoyable on any device.</p>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🎮 Brand New Gameboard</strong></p>
            <p style="color: #B4DCEB;">The gameboard has been <strong>completely rewritten from scratch</strong> to work seamlessly on any screen — phone, tablet, or desktop. Every interaction has been redesigned for clarity and ease of use, no matter where you play.</p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;">🖐️ <strong>Drag & drop actions</strong> – Drag your cards to perform actions naturally: challenge, quest, sing, sing together, move to a location, and more. No more clunky menus — just drag and play.</li>
                <li style="margin-bottom: 6px;">💬 <strong>Free chat</strong> – Ask your opponent to enable chat so you can type messages freely during the match.</li>
                <li style="margin-bottom: 6px;">⛶ <strong>Full screen mode</strong> – Click the expand icon to switch to full screen and focus entirely on your game, with no distractions.</li>
            </ul>

            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>✨ More New Features</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;">🃏 <strong>New Core Constructed cards</strong> – All cards in Core format are now implemented!</li>
                <li style="margin-bottom: 6px;">✏️ <strong>Edit deck</strong> – Tweak your lists without starting from scratch.</li>
                <li style="margin-bottom: 6px;">⚔️ <strong>Best-of-three matches</strong> – now you can choose to play in Best-of-three format, not just a single game.</li>
            </ul>
            <br/>
            <p style="color: #B4DCEB;">Jump in and see the new look — we hope you love it as much as we do!</p>
            <p style="color: #B4DCEB;">If you run into any bugs, please report them in our <a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Discord community</a> — your feedback helps us improve the experience for everyone.</p>
        `,
        date: '04/04/2026',
        image: s3ImageURL('lorcana/ui/new-look.webp'),
    },
    {
        title: 'Winterspell Now Available!',
        content: `
            <p>Get ready to chill out for the coolest adventure to storm into the realm of Lorcana! We're thrilled to announce that <strong>Winterspell</strong>, the 11th set of Disney Lorcana, is now <strong>fully implemented and playable</strong> on Illumineers Arena!</p>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>❄️ What's New in Winterspell</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;"><strong>200+ New Cards</strong> – Experience winter magic with an extensive new card collection featuring beloved Disney characters.</li>
                <li style="margin-bottom: 6px;"><strong>Mickey's Christmas Carol</strong> – Scrooge McDuck and festive glimmers bring holiday cheer to your decks.</li>
                <li style="margin-bottom: 6px;"><strong>Lilo & Stitch: The Series</strong> – Experiment 626 meets sub-zero weather with Angel, Reuben, Slushy, and more experiments joining the fun.</li>
                <li style="margin-bottom: 6px;"><strong>Pocahontas Debut</strong> – Making her realm debut alongside Flit, Meeko, and forest friends.</li>
                <li style="margin-bottom: 6px;"><strong>Frozen Characters</strong> – Elsa as Ice Artisan attempts to stop the mysterious vine with her mystical powers, plus Anna, Olaf, and more.</li>
                <li style="margin-bottom: 6px;"><strong>The Fox and the Hound</strong> – Tod and Copper embark on wintry adventures with Big Mama, Vixey, and friends.</li>
            </ul>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>🎮 How to Play</strong></p>
            <ul style="padding-left: 16px; margin-top: 4px; color: #B4DCEB;">
                <li style="margin-bottom: 6px;">All Winterspell cards are available to all players immediately.</li>
                <li style="margin-bottom: 6px;">Use the <strong>"Set Preview"</strong> format mode when starting a new match to explore and test Winterspell cards.</li>
                <li style="margin-bottom: 6px;">Build new decks with Winterspell cards in the Deck Builder.</li>
            </ul>
            
            <p style="font-size: 1.2rem; color: #fff; margin-top: 1rem; margin-bottom: 0.5rem;"><strong>⚠️ Important Notice</strong></p>
            <p style="color: #B4DCEB;">Since these cards are brand new to the platform, we appreciate your <strong>patience</strong> as we work through any issues. If you encounter any bugs or unexpected behavior while playing with Winterspell cards, please use the <strong>"Report Bug"</strong> button in the top corner during your match. Your reports help us tremendously in improving the game experience for everyone!</p>

            <p style="color: #B4DCEB;">Although Winterspell is almost complete, we're well aware that many cards are still missing. If you're eager to try new decks with cards that aren't available yet, you can use the <a target="_blank" href="${REQUEST_CARD_LINK}" style="color:lightblue;">#request-card</a> channel on our Discord to help us decide which card to implement first. We'll do our best to release it as soon as possible.</p>

            <p style="margin-bottom:0;"><a target="_blank" href="${DISCORD_LINK}" style="color:lightblue;">Join our Discord for discussions, deck building tips, and community events</a>!</p>
        `,
        date: '07/02/2026',
        image: s3ImageURL('lorcana/ui/winterspell.webp'),
        imageAlt: 'Winterspell - The 11th Set of Disney Lorcana',
    },
];
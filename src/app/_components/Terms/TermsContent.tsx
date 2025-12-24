'use client';
import React from 'react';
import { Box, Typography, Divider, List, ListItem, ListItemText } from '@mui/material';

export const tosBlocks = [
    { type: 'title', text: 'Illumineers Arena – Terms of Service' },
    { type: 'heading', text: 'Introduction' },
    { type: 'p', text: 'By accessing or using Illumineers Arena ("the Site"), you agree to these Terms of Service ("Terms"). If you do not agree, you may not use the Site.' },
    { type: 'p', text: 'Illumineers Arena is a free, non-commercial, fan project designed for online playtesting of Disney Lorcana Trading Card Game decks. It is not affiliated with, endorsed by, or associated with Disney, Ravensburger, or any other rights holders. All related trademarks and intellectual property remain the property of their respective owners.' },
    { type: 'heading', text: 'Eligibility & Accounts' },
    {
        type: 'ol', items: [
            'Users must be at least 18 years of age to use the Site.',
            'Users must create an account to access the Site. Registration is required and accounts may be created through third-party logins (Discord).',
            'Offensive usernames are prohibited. The Site reserves the right to reject, suspend, or require renaming of usernames that violate community standards.',
        ]
    },
    { type: 'heading', text: 'Code of Conduct' },
    {
        type: 'ol', items: [
            'The Site reserves the right to mute, suspend, or otherwise restrict accounts that violate the rules below, at its sole discretion, for any duration deemed appropriate.',
            'Users must not use slurs or vulgarity in text chat or in usernames.',
            'Harassment or abusive behavior towards other users in text chat is prohibited.',
            'Impersonation of other users, moderators, or administrators is prohibited.',
            'No Streaming or Public Content: Users should avoid livestreaming, recording videos, or creating public content that shows gameplay from Illumineers Arena. Since the project is entirely unofficial, we want to prevent any confusion that might make it look like an endorsed or official Lorcana platform. Keeping things low-profile helps protect the project and ensure it can continue existing for everyone.',
            'No Organized Tournaments: Illumineers Arena is designed for friendly games, not structured competitions. Users should not host tournaments, leagues, or events with entry fees, prizes, or rankings using the platform. The competitive scene has great official spaces already; here we want to maintain a relaxed, casual atmosphere.'
        ]
    },
    { type: 'heading', text: 'Decks' },
    {
        type: 'ol', items: [
            'Users may create or import decks for use on the Site.',
            'User deck information is private and not distributed outside of gameplay. The Site does not claim ownership of decks, nor does it share or publish deck data beyond what occurs during play sessions unless explicitly permitted by the user for the purpose of tracking play statistics.'
        ]
    },
    { type: 'heading', text: 'Intellectual Property' },
    {
        type: 'ol', items: [
            'Lorcana Intellectual Property: All Disney Lorcana names, images, card designs, characters, and related intellectual property are the property of their respective owners (Disney and Ravensburger). Illumineers Arena makes no claim of ownership and operates solely as a non-commercial fan project.',
        ]
    },
    { type: 'heading', text: 'Unofficial Fan Project' },
    { type: 'p', text: 'Illumineers Arena is a passion project made by fans, for fans. We are not affiliated with Disney, Ravensburger, or any official Lorcana entity. All trademarks and copyrights remain their property. Our goal is simply to give the community a space to enjoy the game informally.' },
    { type: 'heading', text: 'Privacy & Data Use' },
    {
        type: 'ol', items: [
            'Minimal Data Collection: Illumineers Arena does not collect or store personal information beyond what is necessary to operate the Site. Login is handled via Discord; passwords are never stored by the Site.',
            'Chat Data: Chat is not recorded in logs during normal gameplay. If a user files a \'Report Player\' complaint, the relevant chat session may be captured temporarily for moderation review.',
            'Bug Reports: User-submitted bug reports may include the current game state and technical details such as screen resolution. This data is used only to diagnose and resolve issues.',
            'Deck Data: User deck information is private and not distributed outside of gameplay. Deck contents are visible only during play, and only to opponents and spectators in that match unless a private lobby is used.',
            'Statistics Integration: The Site may send anonymized game and card play statistics to third-party services for deck statistics and analytics. This is entirely optional and only occurs if users provide their deck link or key. Use of such a link constitutes implicit consent for the Site to share user deck and play data with the third-party service. Otherwise, data is not shared outside of the Site.',
            'No Advertising or Tracking: The Site does not use Google Analytics, advertising networks, or third-party trackers. Cookies or similar technologies may be used only for login and session management.',
            'Data Sharing: The Site does not sell, rent, or otherwise share user data with third parties, except as noted above, where required by law, or where users have given consent. The Site may expand integrations to additional third-party services in the future (e.g., new deck statistics providers), but will not share game data without user consent.',
            'Data Retention: Data related to moderation may be retained only as long as necessary to address the relevant issue. Deck data may be deleted from the user\'s account but may be retained in logs for a period of time.'
        ]
    },
    { type: 'heading', text: 'Disclaimer of Warranties' },
    {
        type: 'ol', items: [
            'The Site is provided on an \'AS IS\' and \'AS AVAILABLE\' basis without warranties of any kind.',
            'The Site does not guarantee uninterrupted availability and may be unavailable at times due to maintenance, code deployments, or other reasons.',
            'Still in Development: Illumineers Arena is always evolving, which means you might encounter the occasional bug or glitch. If something acts strange, please report it; it helps us improve the experience for everyone. If any issue pops up mid-game, please stay patient and keep in mind we\'re all here to have fun. Most importantly, report the issue to us so we can fix it and make the experience better for everyone.'
        ]
    },
    { type: 'heading', text: 'Limitation of Liability' },
    { type: 'p', text: 'To the fullest extent permitted by applicable law, Illumineers Arena and its contributors shall not be liable for any damages arising from or related to your use of the Site.' },
    { type: 'heading', text: 'Termination' },
    { type: 'p', text: 'The Site reserves the right to restrict, suspend, or terminate access for any user who violates these Terms or engages in conduct deemed harmful to the Site or its community.' },
    { type: 'heading', text: 'Changes to Terms' },
    { type: 'p', text: 'These Terms may be updated periodically. The latest version will always be posted on this page. Continued use of the Site constitutes acceptance of any modifications.' }
] as const;

interface TermsContentProps {
    scrollable?: boolean;
    scrollRef?: React.RefObject<HTMLDivElement>;
    onScroll?: () => void;
}

const TermsContent: React.FC<TermsContentProps> = ({ scrollable = false, scrollRef, onScroll }) => {
    const styles = {
        scroll: {
            overflowY: scrollable ? ('auto' as const) : ('visible' as const),
            paddingRight: scrollable ? '8px' : 0,
            flex: scrollable ? 1 : 'none',
            minHeight: scrollable ? 0 : 'auto',
            maxHeight: scrollable ? 'calc(100vh - 300px)' : 'none',
        },
        sectionTitle: { fontWeight: 700, mt: 2 },
        paragraph: { opacity: 0.95, mt: 1 },
        list: { pl: 3, mt: 1, listStyleType: 'decimal', listStylePosition: 'outside' },
        li: { display: 'list-item', listStyleType: 'decimal', pl: 1 },
    };

    return (
        <Box 
            ref={scrollRef}
            sx={styles.scroll}
            onScroll={onScroll}
        >
            {tosBlocks.map((block, idx) => {
                if (block.type === 'title') {
                    return <Typography key={idx} variant="h5" fontWeight={700} gutterBottom>{block.text}</Typography>;
                }
                if (block.type === 'heading') {
                    return <Typography key={idx} variant="h6" sx={styles.sectionTitle}>{block.text}</Typography>;
                }
                if (block.type === 'p') {
                    return <Typography key={idx} variant="body1" sx={styles.paragraph} paragraph>{block.text}</Typography>;
                }
                if (block.type === 'ol') {
                    return (
                        <List key={idx} component="ol" sx={styles.list}>
                            {block.items.map((it, i) => {
                                // Check if the item starts with a short phrase followed by a colon
                                const colonIndex = it.indexOf(':');
                                if (colonIndex > 0 && colonIndex < 50) { // Reasonable limit for "short phrase"
                                    const beforeColon = it.substring(0, colonIndex);
                                    const afterColon = it.substring(colonIndex);
                                    return (
                                        <ListItem key={i} component="li" sx={styles.li}>
                                            <ListItemText
                                                primary={
                                                    <>
                                                        <Typography component="span" sx={{ fontWeight: 'bold' }}>
                                                            {beforeColon}
                                                        </Typography>
                                                        {afterColon}
                                                    </>
                                                }
                                            />
                                        </ListItem>
                                    );
                                } else {
                                    return (
                                        <ListItem key={i} component="li" sx={styles.li}>
                                            <ListItemText primary={it} />
                                        </ListItem>
                                    );
                                }
                            })}
                        </List>
                    );
                }
                return null;
            })}
        </Box>
    );
};

export default TermsContent;


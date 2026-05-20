/**
 * Built-in Practice Bot portraits (served from `public/lorcana/avatar/`).
 * Keys must match backend bot `username` (e.g. Ursula, The Queen).
 */
export const BOT_LOCAL_AVATAR_PATH_BY_USERNAME: Record<string, string> = {
    Ursula: 'bot/ursula.webp',
    Scar: 'bot/scar.webp',
    'The Queen': 'bot/the-queen.webp',
    Morph: 'bot/morph.webp',
};

/** Absolute app path suitable for `<img src>` — not catalog CDN. */
export function getBotLocalAvatarPublicHref(displayNameOrUsername: string | undefined): string | undefined {
    if (!displayNameOrUsername?.trim()) {
        return undefined;
    }
    const fragment = BOT_LOCAL_AVATAR_PATH_BY_USERNAME[displayNameOrUsername.trim()];
    return fragment !== undefined ? `/lorcana/avatar/${fragment}` : undefined;
}

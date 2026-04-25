import type { ICardMapEntry, IDeckCard } from '@/app/_hooks/data/cards';

/** Display name for a deck list line, matching game history "copy decklist" format. */
export function decklistDisplayName(card: IDeckCard, mapEntry: ICardMapEntry | undefined): string {
    if (mapEntry) {
        return mapEntry.subtitle ? `${mapEntry.name} - ${mapEntry.subtitle}` : mapEntry.name;
    }
    return card.internal_name;
}

/**
 * Full deck list as plain text: one `count name` line per card, newline-separated.
 * Pass either a pre-built `Map` or the card map array from `useCardMapQuery`.
 */
export function formatDecklistText(
    deckJSON: IDeckCard[],
    cardMap: Map<string, ICardMapEntry> | ICardMapEntry[]
): string {
    const map = Array.isArray(cardMap) ? new Map(cardMap.map((e) => [e.id, e])) : cardMap;
    const lines = deckJSON.map((c) => {
        const mapEntry = map.get(c.id);
        return `${c.count} ${decklistDisplayName(c, mapEntry)}`;
    });
    return lines.join('\n');
}

export function filenameSafeDeckName(name: string): string {
    const trimmed = name.trim() || 'deck';
    return trimmed.replace(/[^a-zA-Z0-9 _.-]+/g, '_').replace(/\s+/g, '_').slice(0, 80);
}

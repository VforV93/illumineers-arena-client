/**
 * Module-scoped zone element registry.
 * Maps a zone key (e.g. "deck-player1Id") → the zone's DOM element.
 * Used by MoveCardTask to get the "from" position for cards that
 * weren't previously rendered as individual DOM elements (e.g., deck cards).
 */

const zoneElements = new Map<string, HTMLElement>();

export function registerZone(key: string, el: HTMLElement): void {
    zoneElements.set(key, el);
}

export function unregisterZone(key: string): void {
    zoneElements.delete(key);
}

export function getZoneRect(key: string): DOMRect | null {
    return zoneElements.get(key)?.getBoundingClientRect() ?? null;
}

export function zoneKey(zone: 'deck' | 'hand' | 'inkwell' | 'discard', playerId: string): string {
    return `${zone}-${playerId}`;
}

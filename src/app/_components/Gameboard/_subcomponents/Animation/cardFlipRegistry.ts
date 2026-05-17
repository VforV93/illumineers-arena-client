/**
 * Module-scoped FLIP registry.
 * Maps card uuid → its last known DOMRect (captured on unmount) and current element.
 * Module scope is required so data survives the cross-zone unmount/remount cycle.
 */

interface CardFlipEntry {
    /** Position snapshot taken when the card unmounted from its previous zone */
    preLeaveRect: DOMRect | null;
    /** The current mounted DOM element for this card */
    el: HTMLElement | null;
}

const registry = new Map<string, CardFlipEntry>();

/** Called by GameCard useLayoutEffect when the card mounts */
export function registerCard(uuid: string, el: HTMLElement): void {
    const existing = registry.get(uuid);
    registry.set(uuid, {
        preLeaveRect: existing?.preLeaveRect ?? null,
        el,
    });
}

/**
 * Called by GameCard useLayoutEffect cleanup (on unmount).
 * Snapshots the current rect so MoveCardTask can read it later.
 */
export function unregisterCard(uuid: string, el: HTMLElement): void {
    const rect = el.getBoundingClientRect();
    registry.set(uuid, { preLeaveRect: rect, el: null });
}

/** Returns the pre-leave rect and clears it (one-shot consumption). */
export function consumePreLeaveRect(uuid: string): DOMRect | null {
    const entry = registry.get(uuid);
    if (!entry?.preLeaveRect) return null;
    registry.set(uuid, { preLeaveRect: null, el: entry.el });
    return entry.preLeaveRect;
}

/** Returns the current element reference for a card. */
export function getCardElement(uuid: string): HTMLElement | null {
    return registry.get(uuid)?.el ?? null;
}

/** Called on game end / context reset to avoid stale entries */
export function clearRegistry(): void {
    registry.clear();
}

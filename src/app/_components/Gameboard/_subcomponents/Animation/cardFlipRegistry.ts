/**
 * Module-scoped FLIP registry.
 * Maps card uuid → its last known DOMRect (cached on every render + captured on unmount),
 * current element, and a visual clone captured at unmount for overlay animations.
 * Module scope is required so data survives the cross-zone unmount/remount cycle.
 */

interface CardFlipEntry {
    /** Position snapshot taken when the card unmounted from its previous zone */
    preLeaveRect: DOMRect | null;
    /** Visual clone captured at unmount (DOM structure preserved in memory) */
    preLeaveClone: HTMLElement | null;
    /** The current mounted DOM element for this card */
    el: HTMLElement | null;
    /** Last known rect while card is in DOM — updated on every render via updateCardRect */
    cachedRect: DOMRect | null;
}

const registry = new Map<string, CardFlipEntry>();

/** Called by GameCard useLayoutEffect when the card mounts */
export function registerCard(uuid: string, el: HTMLElement): void {
    const existing = registry.get(uuid);
    const rect = el.getBoundingClientRect();
    registry.set(uuid, {
        preLeaveRect: existing?.preLeaveRect ?? null,
        preLeaveClone: existing?.preLeaveClone ?? null,
        el,
        cachedRect: rect.width > 0 || rect.height > 0 ? rect : (existing?.cachedRect ?? null),
    });
}

/**
 * Called by a no-dep useLayoutEffect in GameCard on EVERY render.
 * Keeps cachedRect fresh so the pre-leave position is accurate even if the
 * card shifted due to other cards being added/removed from the zone.
 */
export function updateCardRect(uuid: string, el: HTMLElement): void {
    const entry = registry.get(uuid);
    // No entry at all means the registry was cleared (e.g. HMR module reset) while
    // the component stayed mounted. Re-register so cachedRect is populated again.
    if (!entry) {
        registerCard(uuid, el);
        return;
    }
    // entry.el === null means this card is in the "pre-leave" state — don't touch it.
    if (!entry.el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
        registry.set(uuid, { ...entry, cachedRect: rect });
    }
}

/**
 * Called by GameCard useLayoutEffect cleanup (on unmount).
 * Falls back to cachedRect for position (getBoundingClientRect returns zeros for
 * detached elements since React removes the DOM node before layout-effect cleanups run).
 * Also captures a visual clone of the element for overlay animations.
 */
export function unregisterCard(uuid: string, el: HTMLElement): void {
    const existing = registry.get(uuid);
    // Element is detached at this point — getBoundingClientRect() returns zeros.
    // Use the last valid cachedRect captured while the element was in the document.
    const rect = existing?.cachedRect ?? null;
    // Clone preserves DOM structure, CSS classes, inline styles, and image srcs.
    const clone = el.cloneNode(true) as HTMLElement;
    clone.style.pointerEvents = 'none';
    registry.set(uuid, {
        preLeaveRect: rect,
        preLeaveClone: clone,
        el: null,
        cachedRect: null,
    });
}

/** Returns the pre-leave rect and clears it (one-shot consumption). */
export function consumePreLeaveRect(uuid: string): DOMRect | null {
    const entry = registry.get(uuid);
    if (!entry?.preLeaveRect) return null;
    registry.set(uuid, { ...entry, preLeaveRect: null });
    return entry.preLeaveRect;
}

/**
 * Returns the pre-leave rect + clone and clears both (one-shot consumption).
 * Used by BanishToDiscardTask to animate the card flying to discard.
 */
export function consumePreLeaveClone(uuid: string): { rect: DOMRect; clone: HTMLElement } | null {
    const entry = registry.get(uuid);
    if (!entry?.preLeaveRect || !entry?.preLeaveClone) return null;
    const result = { rect: entry.preLeaveRect, clone: entry.preLeaveClone };
    registry.set(uuid, { ...entry, preLeaveRect: null, preLeaveClone: null });
    return result;
}

/** Returns the current element reference for a card. */
export function getCardElement(uuid: string): HTMLElement | null {
    return registry.get(uuid)?.el ?? null;
}

/** Called on game end / context reset to avoid stale entries */
export function clearRegistry(): void {
    registry.clear();
}

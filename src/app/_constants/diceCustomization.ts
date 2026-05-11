import type { DiceProps } from '@/app/_components/ui/Dice';
import { CUSTOM_SIX_GLYPHS, isCustomSixKey } from '@/app/_constants/diceCustomSixMap';

/** Max background colours stored / sent per dice style (matches server). */
export const MAX_DICE_BG_COLORS = 12;

export interface DiceCustomization {
    number: boolean;
    colorNumber: string;
    /** Face background gradient stops (order preserved). */
    colorBackground: string[];
    customSix?: string;
}

export const DEFAULT_DICE_CUSTOMIZATION: DiceCustomization = {
    number: false,
    colorNumber: '#000',
    colorBackground: ['#ffffff', '#f0f0f0'],
};

/** Normalizes API / legacy payloads: plain string becomes a one-element array. */
export function normalizeColorBackground(raw: unknown): string[] {
    if (Array.isArray(raw)) {
        const out = raw
            .filter((x): x is string => typeof x === 'string')
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
        if (out.length > 0) return out.slice(0, MAX_DICE_BG_COLORS);
    }
    if (typeof raw === 'string' && raw.trim().length > 0) return [raw.trim()];
    return [...DEFAULT_DICE_CUSTOMIZATION.colorBackground];
}

export function normalizeDiceCustomization(raw: Partial<DiceCustomization> | undefined | null): DiceCustomization {
    if (!raw || typeof raw !== 'object') {
        return { ...DEFAULT_DICE_CUSTOMIZATION };
    }
    const number = typeof raw.number === 'boolean' ? raw.number : DEFAULT_DICE_CUSTOMIZATION.number;
    const colorNumber =
        typeof raw.colorNumber === 'string' && raw.colorNumber.trim().length > 0
            ? raw.colorNumber.trim()
            : DEFAULT_DICE_CUSTOMIZATION.colorNumber;
    const colorBackground = normalizeColorBackground(raw.colorBackground);
    const customSix =
        raw.customSix !== undefined && raw.customSix !== null && typeof raw.customSix === 'string'
            ? raw.customSix.trim() || undefined
            : undefined;
    return {
        number,
        colorNumber,
        colorBackground,
        ...(customSix ? { customSix } : {}),
    };
}

export function diceCustomizationToDiceProps(d: DiceCustomization): Pick<
    DiceProps,
    'faceVariant' | 'bgColor' | 'numberColor' | 'customSixGlyph'
> {
    const normalized = normalizeDiceCustomization(d);
    const customSixGlyph =
        normalized.customSix != null &&
        normalized.customSix !== '' &&
        isCustomSixKey(normalized.customSix)
            ? CUSTOM_SIX_GLYPHS[normalized.customSix]
            : undefined;
    return {
        faceVariant: normalized.number ? 'number' : 'dots',
        bgColor: normalized.colorBackground,
        numberColor: normalized.colorNumber,
        ...(customSixGlyph ? { customSixGlyph } : {}),
    };
}

export const DICE_STYLE_OPTIONS: { label: string; dice: DiceCustomization }[] = [
    { label: 'Classic', dice: { ...DEFAULT_DICE_CUSTOMIZATION } },
    {
        label: 'Midnight',
        dice: {
            number: false,
            colorNumber: '#f5f5f5',
            colorBackground: ['#1a1a1a', '#2d2d2d'],
        },
    },
    {
        label: 'Reign of Jaffar',
        dice: {
            number: true,
            colorNumber: 'rgb(194, 0, 0)',
            colorBackground: ['rgb(240, 149, 89)', 'rgb(219, 88, 36)'],
        },
    },
    {
        label: 'Azurite Sea',
        dice: {
            number: true,
            colorNumber: 'rgb(223, 255, 237)',
            colorBackground: ['rgb(50, 100, 72)', 'rgb(116, 185, 154)'],
            customSix: 'star',
        },
    },
    {
        label: 'Ursula Returns',
        dice: {
            number: true,
            colorNumber: 'rgb(208, 123, 37)',
            colorBackground: ['rgb(118, 60, 193)', ' #523677'],
        },
    },
    {
        label: 'Whispers In The Well',
        dice: {
            number: true,
            colorNumber: 'rgb(62, 62, 62)',
            colorBackground: ['rgb(79, 255, 135)', 'rgb(25, 186, 116)'],
        },
    },
    {
        label: 'Winterspell',
        dice: {
            number: true,
            colorNumber: 'rgb(38, 175, 249)',
            colorBackground: ['rgb(182, 238, 255)', 'rgb(232, 247, 248)'],
        },
    },
    {
        label: 'Wild unknown',
        dice: {
            number: true,
            colorNumber: '#98eb22',
            colorBackground: ['#ff7b01', '#fb4818'],
            customSix: 'lorcana',
        },
    },
];

function slugifyDicePresetLabel(label: string): string {
    return label
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/** Slug (e.g. from `dice.azurite-sea` or tag `dice-preset:azurite-sea`) → preset. */
export const DICE_PRESET_BY_SLUG: Record<string, DiceCustomization> = (() => {
    const map: Record<string, DiceCustomization> = {};
    for (const opt of DICE_STYLE_OPTIONS) {
        map[slugifyDicePresetLabel(opt.label)] = opt.dice;
    }
    map.default = DICE_STYLE_OPTIONS[0].dice;
    return map;
})();

/**
 * Maps cosmetics catalog entries for slot `dice` to 3D dice props data.
 * Uses tag `dice-preset:<slug>` or key prefix `dice.<slug>` when present.
 */
export function diceCustomizationFromCatalogRef(catalogKey: string, tags: string[]): DiceCustomization | null {
    for (const tag of tags) {
        const m = /^dice-preset:([a-z0-9-]+)$/i.exec(tag.trim());
        if (m) {
            const preset = DICE_PRESET_BY_SLUG[m[1].toLowerCase()];
            if (preset) return preset;
        }
    }
    const keyMatch = /^dice\.(.+)$/i.exec(catalogKey);
    if (keyMatch) {
        const slug = keyMatch[1].toLowerCase();
        return DICE_PRESET_BY_SLUG[slug] ?? null;
    }
    return null;
}

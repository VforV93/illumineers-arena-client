import type { DiceProps } from '@/app/_components/ui/Dice';
import { CUSTOM_SIX_GLYPHS, isCustomSixKey } from '@/app/_constants/diceCustomSixMap';

export interface DiceCustomization {
    number: boolean;
    colorNumber: string;
    colorBackground: string;
    customSix?: string;
}

export const DEFAULT_DICE_CUSTOMIZATION: DiceCustomization = {
    number: false,
    colorNumber: '#000',
    colorBackground: '#fff',
};

export function diceCustomizationToDiceProps(d: DiceCustomization): Pick<
    DiceProps,
    'faceVariant' | 'bgColor' | 'numberColor' | 'customSixGlyph'
> {
    const customSixGlyph =
        d.customSix != null && d.customSix !== '' && isCustomSixKey(d.customSix)
            ? CUSTOM_SIX_GLYPHS[d.customSix]
            : undefined;
    return {
        faceVariant: d.number ? 'number' : 'dots',
        bgColor: d.colorBackground,
        numberColor: d.colorNumber,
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
            colorBackground: '#1a1a1a',
        },
    },
    {
        label: 'Amber numbers',
        dice: {
            number: true,
            colorNumber: '#b45309',
            colorBackground: '#fffbeb',
        },
    },
    {
        label: 'Sapphire numbers',
        dice: {
            number: true,
            colorNumber: '#1e3a5f',
            colorBackground: '#e0f2fe',
        },
    },
    {
        label: 'Star six',
        dice: {
            number: false,
            colorNumber: '#1d4ed8',
            colorBackground: '#eff6ff',
            customSix: 'star',
        },
    },
    {
        label: 'Crown six',
        dice: {
            number: true,
            colorNumber: '#7c3aed',
            colorBackground: '#faf5ff',
            customSix: 'crown',
        },
    },
];

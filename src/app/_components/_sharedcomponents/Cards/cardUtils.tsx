import {
    ICardData,
    CardStyle,
    IServerCardData,
    ISetCode,
    IPreviewCard,
    CardActionType,
    IInkColor,
    Keyword,
    KeywordName
} from './CardTypes';

/** Muted ink tones for preview placeholders (under card art while loading or on image error). */
const INK_PREVIEW_FALLBACK_HEX: Record<IInkColor, string> = {
    amber: '#B8892E',
    amethyst: '#6B4682',
    emerald: '#257A52',
    ruby: '#A82832',
    sapphire: '#245C9E',
    steel: '#5C6B78',
};

const NEUTRAL_PREVIEW_FALLBACK_HEX = '#3f3f46';

/**
 * Solid background for card preview areas when art is loading or missing.
 * Uses the first ink color when available.
 */
export const previewCardImageFallbackBackground = (inkColors: string[] | undefined): string => {
    const first = inkColors?.[0]?.toLowerCase();
    if (first && Object.prototype.hasOwnProperty.call(INK_PREVIEW_FALLBACK_HEX, first)) {
        return INK_PREVIEW_FALLBACK_HEX[first as IInkColor];
    }
    return NEUTRAL_PREVIEW_FALLBACK_HEX;
};

export interface ICardUtils {
    getBorderColor: (card: ICardData, player: string, promptType?: string) => string | null;
    getAdditionalStrength: (keywords: Keyword[] | undefined, additionalStrength: number | undefined, isAttacking: boolean) => number;
}

// Type guard to check if the card is ICardData
export const isGameCard = (card: ICardData | IServerCardData | ISetCode | IPreviewCard): card is ICardData => {
    return (card as ICardData).zone !== undefined || (card as ICardData).uuid !== undefined;
};

export const isSetCodeCard = (card: ICardData | IServerCardData | ISetCode | IPreviewCard): card is ISetCode => {
    return (card as ISetCode).setId !== undefined;
};

export const isPreviewCard = (card:ICardData | IServerCardData | ISetCode | IPreviewCard): card is IPreviewCard => {
    return (card as IPreviewCard).nameAndSubtitle !== undefined;
}

export const parseSetId = (fullCardId: string): { set: string; number: string } => {
    const parts = fullCardId.split('_');
    const set = parts.pop() || ''; // The set is always the last part
    const id = parts.join('_'); // Everything before the set (handles formats like "6_P3_SSK")
    return {
        set,
        number: id, // Return as string to preserve IDs like "6P3" or "11_P3"
    };
};


export const getBorderColor = (card: ICardData, player: string, promptType: string = '', style: CardStyle = CardStyle.Plain): string | null => {
    if (!card) return null;

    if (style === CardStyle.Prompt) {
        if (card.selected) {
            return 'var(--selection-blue)';
        } else {
            return null;
        }
    }

    if (promptType === 'resource' && card.selectable && !card.selected) {
        return 'var(--selection-yellow)';
    }

    if (card.selected) {
        return 'var(--selection-blue)';
    }

    if (card.selectable) {
        return card.controllerId === player ? 'var(--selection-green)' : 'var(--selection-red)';
    }

    return null;
}

export const getAdditionalStrength = (keywords: Keyword[] | undefined, additionalStrength: number | undefined, isAttacking: boolean): number => {
    if (!isAttacking || !keywords) {
        return additionalStrength ?? 0;
    }
    return (additionalStrength ?? 0) + keywords
        .filter(keyword => keyword.name === KeywordName.Challenger)
        .reduce((acc: number, { number }) => acc + (number ?? 0), 0);
};


export const hasLegalAction = (card: ICardData, ...actions: CardActionType[]) =>
    actions.some((action) => card.legalActions?.includes(action));

/** Generic play-field / items strip drop (pay ink). Shift and sing use character targets, not empty zones. */
export const hasLegalGenericPlayDrop = (card: ICardData) =>
    hasLegalAction(card, CardActionType.Play);
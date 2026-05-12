import {
    ICardData,
    IServerCardData,
    ISetCode,
    CardStyle,
    IPreviewCard,
} from '../_components/_sharedcomponents/Cards/CardTypes';
import {
    isGameCard,
    isPreviewCard,
    isSetCodeCard,
    parseSetId
} from '@/app/_components/_sharedcomponents/Cards/cardUtils';
import { Rarity } from '../_components/_sharedcomponents/Cards/CardTypes';
import {
    DEFAULT_CARDBACK_PUBLIC_PATH,
    DEFAULT_CARDBACK_STORAGE_KEY,
} from '@/app/_constants/defaultCardback';

const LEGACY_BOARD_BACKGROUND_PATH = `/lorcana/backgrounds/default.webp`;

export const s3ImageURL = (path: string) => {
    return path;
};

const CDN_ENDPOINT = 'https://illumineers-arena-cards.ams3.digitaloceanspaces.com';
export const CDN_ENDPOINT_CATALOG = `${CDN_ENDPOINT}/catalog`;

export function resolveBoardBackgroundUrl(background: string | undefined): string {
    const trimmed = (background ?? '').trim();
    if (trimmed === '' || trimmed.startsWith('<') || trimmed.includes('PUT-HERE')) {
        return LEGACY_BOARD_BACKGROUND_PATH;
    }
    return `${CDN_ENDPOINT_CATALOG}/${trimmed}`;
}

export const s3URLByServerCardData = (card: IServerCardData) => {
    const id = card.variant_card_id ? card.variant_card_id : card.id;
    return s3URLByCardId(id);
}

export const s3URLByCard = (
    card: ICardData | ISetCode | IPreviewCard | IServerCardData,
    cardStyle: CardStyle = CardStyle.Plain, cardback: string = DEFAULT_CARDBACK_STORAGE_KEY) => {
    // Check for both camelCase (ICardData) and snake_case (IServerCardData)
    const variantId = (card as ICardData).variant?.variantCardId ?? (card as IServerCardData).variant_card_id;
    const id = variantId || (card as ICardData).id;

    if (id) {
        return s3URLByCardId(id, cardStyle);
    }

    if (isSetCodeCard(card)) {
        return s3SimpleCardImageURL(card.setId.set, card.setId.number, cardStyle);
    }
    return s3ImageURL(`${CDN_ENDPOINT_CATALOG}/${cardback}`);
};

export const s3URLByCardId = (id: string, cardStyle: CardStyle = CardStyle.Plain) => {
    const { set, number } = parseSetId(id);
    return s3SimpleCardImageURL(set, number, cardStyle);
}

export const s3CardImageURL = (card: ICardData | IServerCardData | ISetCode | IPreviewCard, cardStyle: CardStyle = CardStyle.Plain) => {
    if (((isGameCard(card) || isSetCodeCard(card) || isPreviewCard(card)) && !card?.setId) && !card?.id) return s3ImageURL(DEFAULT_CARDBACK_PUBLIC_PATH);

    // we check which type it is
    const isGameOrSetCard = isGameCard(card) || isSetCodeCard(card) || isPreviewCard(card);
    const setId = isGameOrSetCard ? card.setId : parseSetId(card.id);

    return s3SimpleCardImageURL(setId.set, setId.number, cardStyle);
};

export const s3SimpleCardImageURL = (set: string, number: string, cardStyle: CardStyle = CardStyle.Plain) => {
    const format = cardStyle === CardStyle.InPlay ? '_crop' : '';
    const imagePath = `cards/${set}/${number}_${set}/${'small' + format}.webp`;
    
    return `${CDN_ENDPOINT}/${imagePath}`;
};


export const s3TokenImageURL = (token_name: string) => {
    return `/lorcana/game/${token_name}.png`;
    // return s3ImageURL(`game/${token_name}.webp`);
}

export const HoloMaskCardImageURL = (id: string, rarity: Rarity, cardStyle: CardStyle = CardStyle.Plain, effect?: string) => {

    const postfix = _getHoloMaskImageName(rarity, effect);

    const { set, number } = parseSetId(id);
    const format = cardStyle === CardStyle.InPlay ? '_crop' : '';
    const imagePath = `cards/${set}/${number}_${set}/${'small_foil_mask_' + postfix + format}.webp`;

    return `${CDN_ENDPOINT}/${imagePath}`;
    // return `lorcana/holo/mask/${imagePath}`;
};


const _getHoloMaskImageName = (rarity: Rarity, effect?: string) => {
    if (effect) {
        return effect;
    }
    switch (rarity) {
        case Rarity.Common:
            return '';
        case Rarity.Iconic:
            return 'lore';
        case Rarity.Enchanted:
            return 'silver';
        default:
            return 'silver';
    }
}
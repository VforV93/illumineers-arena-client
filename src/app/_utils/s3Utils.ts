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

export const s3ImageURL = (path: string) => {
    // const s3Bucket = 'https://karabast-data.s3.amazonaws.com/';
    // return s3Bucket + path;
    return path;
};


export const s3URLByServerCardData = (card: IServerCardData) => {
    const id = card.variant_card_id ? card.variant_card_id : card.id;
    return s3URLByCardId(id);
}

export const s3URLByCard = (
    card: ICardData | ISetCode | IPreviewCard | IServerCardData,
    cardStyle: CardStyle = CardStyle.Plain) => {
    // Check for both camelCase (ICardData) and snake_case (IServerCardData)
    const variantId = (card as ICardData).variant?.variantCardId ?? (card as IServerCardData).variant_card_id;
    const id = variantId || (card as ICardData).id;

    if (id) {
        return s3URLByCardId(id, cardStyle);
    }

    if (isSetCodeCard(card)) {
        return s3SimpleCardImageURL(card.setId.set, card.setId.number, cardStyle);
    }
    return s3ImageURL('/lorcana/card-back.webp');
};

const s3URLByCardId = (id: string, cardStyle: CardStyle = CardStyle.Plain) => {
    const number = parseInt(id.split('_')[0], 10);
    const set = id.split('_')[1];
    return s3SimpleCardImageURL(set, number, cardStyle);
}

export const s3CardImageURL = (card: ICardData | IServerCardData | ISetCode | IPreviewCard, cardStyle: CardStyle = CardStyle.Plain) => {
    if (((isGameCard(card) || isSetCodeCard(card) || isPreviewCard(card)) && !card?.setId) && !card?.id) return s3ImageURL('/lorcana/card-back.webp');

    // we check which type it is
    const isGameOrSetCard = isGameCard(card) || isSetCodeCard(card) || isPreviewCard(card);
    const setId = isGameOrSetCard ? card.setId : parseSetId(card.id);
    // check if the card has a type
    // const cardType = 'type' in card ? card.type || (Array.isArray(card.types) ? card.types.join() : card.types) : undefined;
    // const tokenIds = ['3941784506', '3463348370', '7268926664', '9415311381', '8752877738', '2007868442']
    // if (cardType?.includes('token') || (card.id && tokenIds.includes(card.id))) {
    //     return s3ImageURL(`/cards/_tokens/${card.id}.webp`);
    // }

    return s3SimpleCardImageURL(setId.set, setId.number, cardStyle);
    // return s3ImageURL(`cards/${setId.set}/${format}/large/${cardNumber}.webp?v=2`);
};

export const s3SimpleCardImageURL = (set: string, number: number, cardStyle: CardStyle = CardStyle.Plain) => {
    const format = cardStyle === CardStyle.InPlay ? '_crop' : '';
    return `/cards/${set}/${number + '_' + set}/${'small' + format}.webp`;
};



export const s3TokenImageURL = (token_name: string) => {
    return `/lorcana/game/${token_name}.png`;
    // return s3ImageURL(`game/${token_name}.webp`);
}


export const s3LorcanaBackgroundURL = () => {
    // return s3ImageURL('lorcana/default-background.webp');
    // return s3ImageURL('ui/board-background-1.webp')
    return 'lorcana/default-background.webp';
}
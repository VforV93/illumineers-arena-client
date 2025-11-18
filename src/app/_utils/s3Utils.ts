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

export const s3URLByCardId = (cardId?: string, cardStyle: CardStyle = CardStyle.Plain ) => {
    if (!cardId) return s3ImageURL('/lorcana/card-back.webp');
    const format = cardStyle === CardStyle.InPlay ? '_crop' : '';
    const number = cardId.split('_')[0];
    const set = cardId.split('_')[1];
    return `/cards/${set}/${number+'_'+set}/small${format}.webp`;
};

export const s3CardImageURL = (card: ICardData | IServerCardData | ISetCode | IPreviewCard, cardStyle: CardStyle = CardStyle.Plain ) => {
    if (((isGameCard(card) || isSetCodeCard(card) || isPreviewCard(card)) && !card?.setId) && !card?.id) return s3ImageURL('/lorcana/card-back.webp');

    // we check which type it is
    const isGameOrSetCard = isGameCard(card) || isSetCodeCard(card) || isPreviewCard(card);
    const setId = isGameOrSetCard ? card.setId : parseSetId(card.id);
    // check if the card has a type
    const cardType = 'type' in card ? card.type || (Array.isArray(card.types) ? card.types.join() : card.types) : undefined;
    const tokenIds = ['3941784506', '3463348370', '7268926664', '9415311381', '8752877738', '2007868442']
    if (cardType?.includes('token') || (card.id && tokenIds.includes(card.id))) {
        return s3ImageURL(`/cards/_tokens/${card.id}.webp`);
    }

    // let cardNumber = setId.number.toString().padStart(3, '0')

    // if ((isGameCard(card) && cardType === 'leader' && (card.zone === 'base')) ||
    //     (cardStyle === CardStyle.PlainLeader)) {
    //     cardNumber += '-base';
    // }
    // if (cardType === 'leader' && 'onStartingSide' in card && !card.onStartingSide) {
    //     cardNumber += '2';
    // }

    return s3SimpleCardImageURL(setId.set, setId.number, cardStyle);
    // return s3ImageURL(`cards/${setId.set}/${format}/large/${cardNumber}.webp?v=2`);
};

export const s3SimpleCardImageURL = (set: string, number: number, cardStyle: CardStyle = CardStyle.Plain ) => {
    const format = cardStyle === CardStyle.InPlay ? '_crop' : '';
    return `/cards/${set}/${number+'_'+set}/${'small' + format}.webp`;
};



export const s3TokenImageURL = (token_name: string) =>{
    return `/lorcana/game/${token_name}.png`;
    // return s3ImageURL(`game/${token_name}.webp`);
}


export const s3LorcanaBackgroundURL = () => {
    // return s3ImageURL('lorcana/default-background.webp');
    // return s3ImageURL('ui/board-background-1.webp')
    return 'lorcana/default-background.webp';
}
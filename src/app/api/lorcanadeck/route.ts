export const dynamic = 'force-dynamic';

import { DeckSource, IDeckData } from '@/app/_utils/fetchDeckData';
import { NextResponse } from 'next/server';

interface ILorcanaCard {
    dreamborn: string;
    count: number;
}

interface ILorcanaDeckData {
    uuid: string;
    name: string;
    creator_name: string;
    cards: ILorcanaCard[];
}

// Temporary stub handler to keep the route type-compatible with Next 16.
// If/when this endpoint is re-enabled, replace this with the real implementation.
export async function GET(_req: Request) {
    return NextResponse.json(
        { error: 'Lorcana deck import route is currently disabled' },
        { status: 501 },
    );
}

// export async function GET(req: Request) {
//     try {
//         const { searchParams } = new URL(req.url);
//         const deckList = searchParams.get('deckList');

//         if (!deckList) {
//             console.error('Error: Missing deckList');
//             return NextResponse.json({ error: 'Missing deckLink' }, { status: 400 });
//         }

//         let response: Response;
//         let deckSource = DeckSource.NotSupported;
//         let deckIdentifier: string = '';

//         console.log('Lorcana deckList', deckList);
//         if (deckList.includes('dreamborn.ink')) {
//             const match = deckList.match(/\/decks\/([^\/]+)\/?$/);
//             const deckId = match ? match[1] : null;
//             if(deckId != null) deckIdentifier = deckId;
//             deckSource = DeckSource.Lorcana;
//             if (!deckId) {
//                 console.error('Error: Invalid deckLink format');
//                 return NextResponse.json(
//                     { error: 'Invalid deckLink format' },
//                     { status: 400 }
//                 );
//             }

//             const apiUrl = `https://api-lorcana.com/deck/${deckId}`;

//             response = await fetch(apiUrl, { 
//                 method: 'GET',
//                 headers: {
//                     accept: 'application/json'
//                 }
//             });
//             if (!response.ok) {
//                 if(response.status === 404) {
//                     return NextResponse.json({ error: 'Deck not found. Make sure the deck exists on api-lorcana.com.' }, { status: 404 });
//                 }
//                 console.error('Lorcana API error:', response.statusText);
//                 throw new Error(`Lorcana API error: ${response.statusText}`);
//             }
//         } else {
//             console.error('Error: Deckbuilder not supported');
//             return NextResponse.json({ error: 'Deckbuilder not supported' }, { status: 400 });
//         }

//         let data: IDeckData;
        
//         if (deckSource === DeckSource.Lorcana) {
//             const lorcanaData: ILorcanaDeckData = await response.json();
            
//             // Transform Lorcana data to match IDeckData interface
//             data = {
//                 metadata: {
//                     name: lorcanaData.name,
//                     author: lorcanaData.creator_name
//                 },
//                 deck: lorcanaData.cards.map((card: ILorcanaCard) => ({
//                     id: card.dreamborn,
//                     count: card.count,
//                     ink_colors: []
//                 })),
//                 deckSource: deckSource,
//                 deckID: deckIdentifier,
//                 deckList: deckList
//             };
//         } else {
//             data = await response.json();
//             data.deckSource = deckSource;
//             data.deckID = deckIdentifier;
//         }

//         return NextResponse.json(data);
//     } catch (error) {
//         if (error instanceof Error) {
//             console.error('Internal Server Error:', error.message);
//             return NextResponse.json({ error: error.message }, { status: 500 });
//         }

//         console.error('Unexpected error:', error);
//         return NextResponse.json(
//             { error: 'An unexpected error occurred' },
//             { status: 500 }
//         );
//     }
// }

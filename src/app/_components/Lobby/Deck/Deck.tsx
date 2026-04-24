import React from 'react';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { cn } from '@/lib/utils';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import PreviewCard from '../../_sharedcomponents/Cards/PreviewCard';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import DeckScrollableBox from '../../DeckPage/DeckComponent/DeckScrollableBox';

const Deck: React.FC = () => {
    const { connectedPlayer, lobbyState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;

    const notImplementedList = connectedUser?.unimplementedCards ?? [];
    const isCardNotImplemented = (cardId: string | undefined) =>
        notImplementedList.some((item: ICardData) => item.id === cardId);
    const hasUnimplementedCards = (notImplementedList.length ?? 0) > 0;
    // set decks for connectedUser
    const userMain = connectedUser?.deck?.deck ?? []

    // sort main deck by card cost ascending
    const sortedUserMain = [...userMain].sort((a: { cost: number }, b: { cost: number }) => a.cost - b.cost);

    // Group cards by type
    const groupCardsByType = (cards: ICardData[]) => {
        const grouped = cards.reduce((acc, card) => {
            const type = card.type?.toLowerCase() || 'unknown';
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(card);
            return acc;
        }, {} as Record<string, ICardData[]>);

        // Sort cards within each type by cost, then by name
        Object.keys(grouped).forEach(type => {
            grouped[type].sort((a, b) => {
                if (a.cost !== b.cost) {
                    return (a.cost || 0) - (b.cost || 0);
                }
                return (a.name || '').localeCompare(b.name || '');
            });
        });

        return grouped;
    };

    const groupedCards = groupCardsByType(sortedUserMain);

    // Define the order of card types to display
    const cardTypeOrder = ['character', 'action', 'item', 'song', 'location'];

    // Filter to only show the types we want and that exist in the deck
    const orderedTypes = cardTypeOrder.filter(type => groupedCards[type] && groupedCards[type].length > 0);

    // Add any unknown types that aren't in our predefined list
    const unknownTypes = Object.keys(groupedCards).filter(type => !cardTypeOrder.includes(type) && groupedCards[type].length > 0);
    const allOrderedTypes = [...orderedTypes, ...unknownTypes];

    // Calculate the total counts
    const deckCount = userMain.reduce(
        (sum: number, item: { count: number }) => sum + (item.count || 0),
        0
    ) ?? 0;

    const mainContainerClassName = 'flex flex-wrap gap-3 p-3 text-wrap justify-center';
    /** sm width on small screens; slightly larger from md so the dialog grid stays readable. */
    const deckPreviewContainerClass = 'w-20 md:w-28';

    return (
        <div className="flex h-full min-h-0 w-full flex-col">
            <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col border-0 pt-3">
                <div className="sticky top-0 z-10 flex h-[50px] w-full shrink-0 items-center justify-end">
                    <div className="mr-4 flex items-center text-sm text-foreground">
                        <span
                            className="mr-1 h-[35px] w-[35px] bg-contain bg-center bg-no-repeat md:h-[45px] md:w-[45px]"
                            style={{ backgroundImage: 'url(/cards.svg)' }}
                        />
                        <span className="mr-1 text-lg md:text-2xl">{deckCount}</span>
                    </div>
                </div>
                {hasUnimplementedCards && (
                    <div className="mx-4 mb-3 mt-2 flex shrink-0 items-start gap-2 rounded border border-amber-500/60 bg-amber-500/10 p-2">
                        <span
                            className="mt-0.5 h-6 w-6 shrink-0 bg-contain bg-center bg-no-repeat"
                            style={{ backgroundImage: 'url(/not-implemented.svg)' }}
                        />
                        <p className="text-sm text-[#FFE082]">
                            Some cards in your selected deck are not yet implemented in the game. You can still play with
                            them, but they might not behave correctly in games.
                            <br />
                            Join our Discord if you want to request specific cards to be implemented.
                        </p>
                    </div>
                )}
                {allOrderedTypes.length > 0 ? (
                    <DeckScrollableBox
                        groups={allOrderedTypes}
                        mainContainerClassName={mainContainerClassName}
                        groupCount={(group: string) =>
                            groupedCards[group].reduce((sum, card) => sum + (card.count || 1), 0)
                        }
                        renderContent={(type: string) => (
                            <>
                                {groupedCards[type].map((card: ICardData) => (
                                    <PreviewCard
                                        type={card.type}
                                        key={card.id}
                                        count={card.count ?? 0}
                                        notImplemented={isCardNotImplemented(card.id)}
                                        url={s3URLByCard(card)}
                                        size="sm"
                                        containerClassName={deckPreviewContainerClass}
                                    />
                                ))}
                            </>
                        )}
                    />
                ) : (
                    <div className={cn('min-h-0 flex-1 overflow-auto', mainContainerClassName)}>
                        {sortedUserMain.map((card: ICardData) => (
                            <PreviewCard
                                type={card.type}
                                key={card.id}
                                count={card.count ?? 0}
                                notImplemented={isCardNotImplemented(card.id)}
                                url={s3URLByCard(card)}
                                size="sm"
                                containerClassName={deckPreviewContainerClass}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Deck;
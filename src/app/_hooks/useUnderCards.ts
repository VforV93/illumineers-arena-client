import React, { useCallback } from 'react';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';

export const useUnderCards = (card: ICardData, cardback: string) => {
    const { connectedPlayer, gameState } = useGame();
    const { togglePopup } = usePopup();

    const playerId = card.controllerId || card.ownerId || connectedPlayer;
    const underPile = playerId ? gameState?.players[playerId]?.cardPiles.under ?? [] : [];

    const hasFaceUpUnderCards = card.underCards?.some((underCard) => !underCard.facedown);

    const visibleUnderIds =
        card.underCards?.filter((underCard: { id: string; facedown: boolean }) => !underCard.facedown).map((underCard) => underCard.id) ?? [];

    const visibleUnderCards = underPile.filter(
        (underCard: ICardData) =>
            visibleUnderIds.includes(underCard.uuid) || (underCard.id != null && visibleUnderIds.includes(underCard.id))
    );

    const isUnderCardsSelectable = visibleUnderCards.some((underCard: ICardData) => underCard.selectable);

    const handleUnderCardsClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();

            if (!hasFaceUpUnderCards) {
                return;
            }

            if (visibleUnderCards.length === 0) {
                return;
            }

        togglePopup('pile', {
            uuid: `${card.uuid}-unders`,
            title: `Cards under ${card.name}`,
            cardback, 
            cards: visibleUnderCards,
            source: PopupSource.User,
            buttons: null,
            isPlayableInside: true,
        });
    };

    return {
        isUnderCardsSelectable,
        handleUnderCardsClick,
    };
};

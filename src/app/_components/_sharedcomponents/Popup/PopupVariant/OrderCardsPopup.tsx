'use client';

import { MouseEvent, useCallback, useRef, useState } from 'react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { useDrag, useDrop } from 'react-dnd';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { OrderCardsPopup } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import { CardStyle, ICardData } from '../../Cards/CardTypes';
import GameCard from '../../Cards/GameCard';

const DRAG_TYPE = 'ORDER_CARD';

interface DragItem {
    index: number;
    lastSwapTime: number;
}

interface DraggableCardProps {
    card: ICardData;
    index: number;
    moveCard: (from: number, to: number) => void;
}

const DraggableCard = ({ card, index, moveCard }: DraggableCardProps) => {
    const ref = useRef<HTMLDivElement>(null);

    const [{ isDragging }, drag] = useDrag<DragItem, void, { isDragging: boolean }>({
        type: DRAG_TYPE,
        item: { index, lastSwapTime: 0 },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    });

    const [{ isOver }, drop] = useDrop<DragItem, void, { isOver: boolean }>({
        accept: DRAG_TYPE,
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
        hover: (item, monitor) => {
            if (!ref.current || item.index === index) return;

            // Cooldown: ignore swaps for 150ms after the last one
            const now = performance.now();
            if (now - item.lastSwapTime < 150) return;

            const hoverRect = ref.current.getBoundingClientRect();
            const cardWidth = hoverRect.right - hoverRect.left;

            // Use the dragged card's visual center, not the raw cursor
            const sourceOffset = monitor.getSourceClientOffset();
            if (!sourceOffset) return;
            const draggedCenterX = sourceOffset.x + cardWidth / 2;

            // Swap once the dragged card's center enters 30% into the target
            const threshold = cardWidth * 0.3;
            const leftEdge = hoverRect.left + threshold;
            const rightEdge = hoverRect.right - threshold;

            if (item.index < index && draggedCenterX < leftEdge) return;
            if (item.index > index && draggedCenterX > rightEdge) return;

            moveCard(item.index, index);
            item.index = index;
            item.lastSwapTime = now;
        },
    });

    drag(drop(ref));

    return (
        <div
            ref={ref}
            style={{ willChange: isDragging ? 'transform' : undefined }}
            className={`flex flex-col items-center gap-2 w-[7rem] shrink-0 cursor-grab active:cursor-grabbing transition-opacity duration-150 ${
                isDragging ? 'opacity-40' : 'opacity-100'
            } ${isOver ? 'ring-2 ring-primary rounded-lg' : ''}`}
        >
            <GameCard
                cardStyle={CardStyle.Prompt}
                card={{ ...card, selectable: false, selected: false }}
            />
        </div>
    );
};

interface OrderCardsPopupProps {
    data: OrderCardsPopup;
}

export const OrderCardsPopupModal = ({ data }: OrderCardsPopupProps) => {
    const { sendGameMessage } = useGame();
    const [isMinimized, setIsMinimized] = useState(false);
    const [cards, setCards] = useState<ICardData[]>(data.cards);

    const moveCard = useCallback((fromIndex: number, toIndex: number) => {
        setCards((prev) => {
            const updated = [...prev];
            const [moved] = updated.splice(fromIndex, 1);
            updated.splice(toIndex, 0, moved);
            return updated;
        });
    }, []);

    const handleConfirm = () => {
        const orderedUuids = cards.map((card) => card.uuid).join(',');
        sendGameMessage(['menuButton', orderedUuids, data.uuid]);
    };

    const handleMinimize = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    if (isMinimized) {
        return (
            <div className="flex flex-col gap-4 w-full min-w-0">
                <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                    <h2 className="text-base sm:text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate px-8">
                        {data.title}
                    </h2>
                    <button
                        type="button"
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground"
                        aria-label="Expand"
                        onClick={handleMinimize}
                    >
                        <BiPlus size={20} />
                    </button>
                </header>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 w-full min-w-0">
            <header className="flex items-center justify-center gap-2 relative w-full shrink-0">
                <h2 className="text-base sm:text-lg font-medium text-center text-foreground flex-1 min-w-0 truncate px-8">
                    {data.title}
                </h2>
                <button
                    type="button"
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground"
                    aria-label="Minimize"
                    onClick={handleMinimize}
                >
                    <BiMinus size={20} />
                </button>
            </header>

            {data.description && (
                <p className="text-base sm:text-sm text-center text-muted-foreground break-words">
                    {data.description}
                </p>
            )}

            <p className="text-xs text-center text-muted-foreground">
                ← Top of pile (drawn first) · Bottom of pile (deepest) →
            </p>

            <div className="flex flex-row gap-3 w-full overflow-x-auto overflow-y-hidden py-2 justify-center">
                {cards.map((card, index) => (
                    <DraggableCard
                        key={card.uuid}
                        card={card}
                        index={index}
                        moveCard={moveCard}
                    />
                ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-center shrink-0">
                <AppButton variant="primary" onClick={handleConfirm}>
                    Confirm Order
                </AppButton>
            </div>
        </div>
    );
};

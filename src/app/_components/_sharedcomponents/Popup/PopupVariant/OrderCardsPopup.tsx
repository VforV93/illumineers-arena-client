'use client';

import { type MouseEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { useDrag, useDrop } from 'react-dnd';
import { getEmptyImage } from 'react-dnd-html5-backend';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { OrderCardsPopup } from '../Popup.types';
import { useGame } from '@/app/_contexts/Game.context';
import { CardStyle, ICardData } from '../../Cards/CardTypes';
import GameCard from '../../Cards/GameCard';

const DRAG_TYPE = 'ORDER_CARD';

interface DragItem {
    index: number;
    lastSwapX: number;
    cardWidth: number;
    rafPending: boolean;
    hasSwappedThisDrag: boolean;
    latestHoverIndex: number;
    getCardRect: (i: number) => DOMRect | null;
}

interface DraggableCardProps {
    card: ICardData;
    index: number;
    cardCount: number;
    moveCard: (from: number, to: number) => void;
    registerCardRef: (i: number, el: HTMLDivElement | null) => void;
    getCardRect: (i: number) => DOMRect | null;
}

const DraggableCard = ({
    card,
    index,
    cardCount,
    moveCard,
    registerCardRef,
    getCardRect,
}: DraggableCardProps) => {
    const ref = useRef<HTMLDivElement>(null);

    const [{ isDragging }, drag, dragPreview] = useDrag<DragItem, void, { isDragging: boolean }>({
        type: DRAG_TYPE,
        item: () => {
            const width = ref.current?.getBoundingClientRect().width ?? 0;
            return {
                index,
                lastSwapX: 0,
                cardWidth: width,
                rafPending: false,
                hasSwappedThisDrag: false,
                latestHoverIndex: index,
                getCardRect,
            };
        },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    });

    useEffect(() => {
        dragPreview(getEmptyImage(), { captureDraggingState: true });
    }, [dragPreview]);

    const [{ isOver }, drop] = useDrop<DragItem, void, { isOver: boolean }>({
        accept: DRAG_TYPE,
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
        hover: (item, monitor) => {
            if (item.index === index) return;

            // Coalesce hovers: while one RAF is pending, still track the latest target slot
            // so fast cross-card moves in one frame are not dropped.
            item.latestHoverIndex = index;
            if (item.rafPending) return;
            item.rafPending = true;

            requestAnimationFrame(() => {
                item.rafPending = false;
                const targetIndex = item.latestHoverIndex;
                if (item.index === targetIndex) return;

                const hoverRect = item.getCardRect(targetIndex);
                if (!hoverRect) return;

                const cardWidth = item.cardWidth || hoverRect.width;

                const sourceOffset = monitor.getSourceClientOffset();
                if (!sourceOffset) return;
                const draggedCenterX = sourceOffset.x + cardWidth / 2;

                // After a swap, require the card to move at least 40% of card width
                // from the swap point before allowing another swap (hysteresis)
                if (item.hasSwappedThisDrag) {
                    const distFromLastSwap = Math.abs(draggedCenterX - item.lastSwapX);
                    if (distFromLastSwap < cardWidth * 0.4) return;
                }

                const threshold = cardWidth * 0.3;
                const leftEdge = hoverRect.left + threshold;
                const rightEdge = hoverRect.right - threshold;

                if (item.index < targetIndex && draggedCenterX < leftEdge) return;
                if (item.index > targetIndex && draggedCenterX > rightEdge) return;

                moveCard(item.index, targetIndex);
                item.index = targetIndex;
                item.hasSwappedThisDrag = true;
                item.lastSwapX = draggedCenterX;
            });
        },
    });

    // react-dnd must receive a DOM node (or a ref object), not a callback ref function —
    // otherwise the drop target is the function and the backend calls setAttribute on it.
    const dragDropRef = useCallback(
        (node: HTMLDivElement | null) => {
            ref.current = node;
            registerCardRef(index, node);
            drag(drop(node));
        },
        [drag, drop, index, registerCardRef],
    );

    const canMoveLeft = index > 0;
    const canMoveRight = index < cardCount - 1;

    return (
        <div
            ref={dragDropRef}
            style={{ willChange: isDragging ? 'transform' : undefined }}
            className={`flex flex-col items-center gap-2 w-[7rem] shrink-0 cursor-grab active:cursor-grabbing transition-opacity duration-150 ${
                isDragging ? 'opacity-40' : 'opacity-100'
            } ${isOver ? 'ring-2 ring-primary rounded-lg' : ''}`}
        >
            <GameCard
                cardStyle={CardStyle.Prompt}
                card={{ ...card, selectable: false, selected: false }}
            />
            <span
                className="inline-flex min-h-[1.25rem] min-w-[1.25rem] items-center justify-center rounded-full border border-border bg-muted/80 px-1.5 text-[0.65rem] font-semibold tabular-nums text-foreground shadow-sm"
                aria-label={`Draw order ${index + 1}`}
            >
                {index + 1}
            </span>
            <div
                className="md:hidden flex items-center justify-center gap-1 w-full"
                onPointerDown={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-sm disabled:pointer-events-none disabled:opacity-40"
                    aria-label={`Move ${card.name ?? 'card'} earlier in draw order`}
                    disabled={!canMoveLeft}
                    onClick={() => canMoveLeft && moveCard(index, index - 1)}
                >
                    <ChevronLeft className="size-4" aria-hidden />
                </button>
                <button
                    type="button"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-sm disabled:pointer-events-none disabled:opacity-40"
                    aria-label={`Move ${card.name ?? 'card'} later in draw order`}
                    disabled={!canMoveRight}
                    onClick={() => canMoveRight && moveCard(index, index + 1)}
                >
                    <ChevronRight className="size-4" aria-hidden />
                </button>
            </div>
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
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

    useLayoutEffect(() => {
        cardRefs.current = cardRefs.current.slice(0, cards.length);
    }, [cards.length]);

    const registerCardRef = useCallback((i: number, el: HTMLDivElement | null) => {
        cardRefs.current[i] = el;
    }, []);

    const getCardRect = useCallback((i: number) => cardRefs.current[i]?.getBoundingClientRect() ?? null, []);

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

            <div
                className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-muted-foreground"
                role="note"
            >
                <span className="inline-flex max-w-[min(100%,20rem)] items-center gap-1.5">
                    <ArrowLeft className="size-3.5 shrink-0 opacity-80" strokeWidth={2.25} aria-hidden />
                    <span className="text-center sm:text-left">
                        Lower numbers are drawn first (top of the pile).
                    </span>
                </span>
                <span className="hidden text-border sm:inline" aria-hidden>
                    |
                </span>
                <span className="inline-flex max-w-[min(100%,20rem)] items-center gap-1.5">
                    <span className="text-center sm:text-right">
                        Higher numbers are drawn last (bottom of the pile).
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 opacity-80" strokeWidth={2.25} aria-hidden />
                </span>
            </div>

            {/* DnD uses the GameBoard DndProvider only — a nested TouchBackend would violate react-dnd (two Touch backends). */}
            <div className="w-full min-w-0 overflow-x-auto overflow-y-hidden overscroll-x-contain py-2 [scrollbar-gutter:stable] [-webkit-overflow-scrolling:touch]">
                <div className="flex flex-row gap-3 w-max mx-auto">
                    {cards.map((card, index) => (
                        <DraggableCard
                            key={card.uuid}
                            card={card}
                            index={index}
                            cardCount={cards.length}
                            moveCard={moveCard}
                            registerCardRef={registerCardRef}
                            getCardRect={getCardRect}
                        />
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-center shrink-0">
                <AppButton variant="primary" onClick={handleConfirm}>
                    Confirm Order
                </AppButton>
            </div>
        </div>
    );
};

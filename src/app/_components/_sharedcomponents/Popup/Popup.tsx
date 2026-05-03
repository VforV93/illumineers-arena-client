'use client';

import { PopupData, PopupType, usePopup } from '@/app/_contexts/Popup.context';
import React from 'react';
import { DefaultPopup, BagPopup, ChooseModalPopup, DiceRollPopup, DropdownPopup, OrderCardsPopup, PilePopup, SelectCardsPopup } from './Popup.types';
import { DefaultPopupModal } from './PopupVariant/DefaultPopup';
import { BagPopupModal } from './PopupVariant/BagPopup';
import { ChooseModalPopupModal } from './PopupVariant/ChooseModalPopup';
import { DiceRollPopupModal } from './PopupVariant/DiceRollPopup';
import { OrderCardsPopupModal } from './PopupVariant/OrderCardsPopup';
import { PilePopupModal } from './PopupVariant/PilePopup';
import { SelectCardsPopupModal } from './PopupVariant/SelectCardsPopup';
import { DropdownPopupModal } from './PopupVariant/DropdownPopup';
import { LeaveGamePopupModule } from './PopupVariant/LeaveGamePopup';
import { ListOptionPopupModal } from './PopupVariant/ListOptionPopup';
import { cn } from '@/lib/utils';
import {
    isMulliganSelectPopup,
    MULLIGAN_POPUP_BODY_WRAPPER_CLASS,
    MULLIGAN_POPUP_OVERLAY_LAYOUT_CLASS,
} from './PopupVariant/mulliganSelectCards.constants';

/** Padding that respects notches / home indicators on phones */
const popupSafeAreaPadding =
    'pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]';

interface IPopupShellProps {
    sidebarOpen?: boolean;
}

function renderPopupContent(type: PopupType, data: PopupData) {
    switch (type) {
        case 'default':
            return <DefaultPopupModal data={data as DefaultPopup} />;
        case 'bag':
            return <BagPopupModal data={data as BagPopup} />;
        case 'chooseModal':
            return <ChooseModalPopupModal data={data as ChooseModalPopup} />;
        case 'diceRoll':
            return <DiceRollPopupModal data={data as DiceRollPopup} />;
        case 'list':
            return <ListOptionPopupModal data={data as DefaultPopup} />;
        case 'pile':
            return <PilePopupModal data={data as PilePopup} />;
        case 'select':
            return <SelectCardsPopupModal data={data as SelectCardsPopup} />;
        case 'orderCards':
            return <OrderCardsPopupModal data={data as OrderCardsPopup} />;
        case 'dropdown':
            return <DropdownPopupModal data={data as DropdownPopup} />;
        case 'leaveGame':
            return <LeaveGamePopupModule uuid={data.uuid} />;
        default:
            return null;
    }
}

const PopupShell: React.FC<IPopupShellProps> = ({ sidebarOpen = false }) => {
    const { popups, focusPopup, minimizedPopups } = usePopup();

    if (popups.length === 0) return null;

    const nonDefaultPopups = popups.filter((p) => p.type !== 'default' && p.type !== 'bag' && p.type !== 'list' && p.type !== 'chooseModal' && p.type !== 'diceRoll');
    const defaultPopups = popups.filter((p) => p.type === 'default' || p.type === 'bag' || p.type === 'chooseModal' || p.type === 'diceRoll');
    const listPopups = popups.filter((p) => p.type === 'list');

    const hasDiscardPilePopupOpen = nonDefaultPopups.some(
        (p): p is PilePopup => (p as PilePopup).isPlayableInside === true
    );

    const showOnlyList = listPopups.length > 0 && !hasDiscardPilePopupOpen;
    const popupsToRender = showOnlyList
        ? listPopups
        : [...defaultPopups, ...nonDefaultPopups, ...listPopups];

    const hasLeaveGamePopup = popupsToRender.some((p) => p.type === 'leaveGame');

    const hasVisibleFullscreenModal = popupsToRender.some(
        (p) =>
            p.type !== 'list' && (!minimizedPopups[p.uuid] || isMulliganSelectPopup(p))
    );

    const overlayClass = cn(
        'fixed inset-0 flex items-center justify-center',
        hasLeaveGamePopup ? 'z-[2001]' : 'z-50',
        !showOnlyList && hasVisibleFullscreenModal && 'bg-black/60',
        sidebarOpen && 'md:pl-[266px]'
    );

    const getModalCardClass = (type: PopupType, fullBleedSelectMulligan = false) =>
        cn(
            'w-full max-w-full max-h-[100dvh] min-h-0',
            fullBleedSelectMulligan
                ? 'h-[100dvh] max-h-[100dvh] min-h-[100dvh] sm:max-w-none rounded-none border-0 bg-transparent text-card-foreground shadow-none'
                : cn(
                      'sm:max-h-[90dvh]',
                      type === 'select' || type === 'pile' || type === 'orderCards' ? 'sm:max-w-4xl' : 'sm:max-w-lg',
                      'bg-card shadow-none sm:rounded-xl sm:border sm:shadow-xl'
                  ),
            'flex flex-col rounded-none border-0 text-base text-card-foreground overflow-hidden'
        );

    return (
        <div className={overlayClass} style={{ pointerEvents: 'none' }}>
            {popupsToRender.map((popup, index) => (
                <React.Fragment key={index}>
                    {popup.type === 'list' ?
                        renderPopupContent(popup.type, popup)
                        :
                        <div
                            key={popup.uuid}
                            className={cn(
                                'fixed inset-0 flex',
                                minimizedPopups[popup.uuid] &&
                                    !isMulliganSelectPopup(popup) &&
                                    'pointer-events-none hidden',
                                isMulliganSelectPopup(popup)
                                    ? MULLIGAN_POPUP_OVERLAY_LAYOUT_CLASS
                                    : cn('items-center justify-center p-3 sm:p-4', popupSafeAreaPadding)
                            )}
                            style={{
                                zIndex: 50 + index,
                                pointerEvents: 'auto',
                            }}
                            onClick={() => focusPopup(popup.uuid)}
                        >
                            <div
                                className={getModalCardClass(popup.type, isMulliganSelectPopup(popup))}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div
                                    className={cn(
                                        'flex-1 min-h-0 overflow-x-hidden px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6',
                                        isMulliganSelectPopup(popup)
                                            ? MULLIGAN_POPUP_BODY_WRAPPER_CLASS
                                            : popup.type === 'select'
                                              ? 'flex flex-col overflow-hidden'
                                              : 'overflow-y-auto'
                                    )}
                                >
                                    {renderPopupContent(popup.type, popup)}
                                </div>
                            </div>
                        </div>
                    }
                </React.Fragment>
            ))}
        </div>
    );
};

export default PopupShell;

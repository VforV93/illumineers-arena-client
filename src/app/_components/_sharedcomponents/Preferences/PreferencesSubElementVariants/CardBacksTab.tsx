'use client';

import React from 'react';
import CardBack from '@/app/_components/_sharedcomponents/Preferences/_subComponents/CardBack';
import { useUser } from '@/app/_contexts/User.context';
import { useChangeCardbackMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { isCardBacksAvailable, Role } from '@/app/_utils/roleUtils';
import { cardbacks } from '@/app/_constants/constants';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';

const CARDBACK_PREFIX = '/lorcana/cardbacks/card-back';

function CardBackTab() {
    const { user, updateCardback } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeCardback } = useChangeCardbackMutation();

    const handleChangeCardback = async (cardbackPath: string) => {
        try {
            const newCardbackFromServer = await changeCardback({
                cardback: cardbackPath,
            });
            updateCardback(newCardbackFromServer);
            await queryClient.invalidateQueries({
                queryKey: USER_QUERY_KEYS.DETAIL,
            });
        } catch (error) {
            console.error('Error changing cardback:', error);
        }
    };

    const cardBacksAvailable = isCardBacksAvailable(user?.role as Role | undefined);

    return (
        <>
            <h2 className="mb-2 text-lg font-semibold">Cardbacks</h2>
            <hr className="mb-5 border-border" />
            {user && user.role === Role.Common && (
                <div className="mb-6 p-4 rounded-lg bg-muted/80 flex justify-between items-center gap-4 flex-wrap">
                    <p className="text-sm text-foreground max-w-[28rem]">
                        Card back customization is available for{' '}
                        <strong>Legendary</strong> and higher roles. Upgrade to
                        unlock all card backs and support the project.
                    </p>
                    <UpgradeButton />
                </div>
            )}
            <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3.5 mb-6">
                {cardbacks.map((cardback, index) => {
                    const isSelected =
                        user?.preferences?.cardback === cardback.id;
                    return (
                        <CardBack
                            disabled={index > 0 && !cardBacksAvailable}
                            key={cardback.id}
                            image={`${CARDBACK_PREFIX}-${cardback.id}.webp`}
                            source={cardback.source}
                            selected={isSelected}
                            onClick={() =>
                                cardBacksAvailable &&
                                handleChangeCardback(cardback.id)
                            }
                        />
                    );
                })}
            </div>
        </>
    );
}

export default CardBackTab;

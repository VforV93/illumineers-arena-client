'use client';

import React from 'react';
import CardBack from '@/app/_components/_sharedcomponents/Preferences/_subComponents/CardBack';
import { useUser } from '@/app/_contexts/User.context';
import { useAssetsCatalogQuery, useChangeCardbackMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { Role } from '@/app/_utils/roleUtils';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';
import { CDN_ENDPOINT_CATALOG } from '@/app/_utils/s3Utils';

function CardBackTab() {
    const { user, updateCardback } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeCardback } = useChangeCardbackMutation();
    const assetsCatalogQuery = useAssetsCatalogQuery();

    const handleChangeCardback = async (cardbackId: string) => {
        try {
            const newCardbackFromServer = await changeCardback({
                cardback: cardbackId,
            });
            updateCardback(newCardbackFromServer);
            await queryClient.invalidateQueries({
                queryKey: USER_QUERY_KEYS.DETAIL,
            });
        } catch (error) {
            console.error('Error changing cardback:', error);
        }
    };

    const catalog = assetsCatalogQuery.data?.cardback;
    const equippableIds = new Set(catalog?.available.map((a) => a.id) ?? []);
    const visible = [
        ...(catalog?.available ?? []),
        ...(catalog?.roleLocked ?? []),
    ].sort((a, b) => a.order - b.order);
    const locked = catalog?.locked ?? [];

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
                {visible.map((cardback) => {
                    const isSelected = user?.preferences?.cardback === cardback.id;
                    const disabled = !equippableIds.has(cardback.id);
                    return (
                        <CardBack
                            disabled={disabled}
                            key={cardback.id}
                            image={`${CDN_ENDPOINT_CATALOG}/${cardback.storageKey}`}
                            source={cardback.label ?? cardback.id}
                            selected={isSelected}
                            onClick={() => !disabled && handleChangeCardback(cardback.id)}
                        />
                    );
                })}
            </div>
            {locked.length > 0 && (
                <>
                    <h3 className="text-base font-semibold mb-3">Redeemable Cardbacks</h3>
                    <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3.5 mb-6">
                        {locked.map((cardback) => (
                            <CardBack
                                disabled
                                key={cardback.id}
                                image={`${CDN_ENDPOINT_CATALOG}/${cardback.storageKey}`}
                                source={cardback.label ?? cardback.id}
                                selected={false}
                                onClick={() => undefined}
                            />
                        ))}
                    </div>
                </>
            )}
        </>
    );
}

export default CardBackTab;

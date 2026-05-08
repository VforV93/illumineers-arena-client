'use client';

import React from 'react';
import Banner from '@/app/_components/_sharedcomponents/Preferences/_subComponents/Banner';
import { useUser } from '@/app/_contexts/User.context';
import { useChangeBannerMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { isBannersAvailable, Role } from '@/app/_utils/roleUtils';
import { banners } from '@/app/_constants/constants';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';

function BannersTab() {
    const { user, updateBanner } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeBanner } = useChangeBannerMutation();

    const handleChangeBanner = async (bannerId: string) => {
        try {
            const newBannerFromServer = await changeBanner({ banner: bannerId });
            updateBanner(newBannerFromServer);
            await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
        } catch (error) {
            console.error('Error changing banner:', error);
        }
    };

    const bannersAvailable = isBannersAvailable(user?.role);

    return (
        <>
            <h2 className="mb-2 text-lg font-semibold">Banners</h2>
            <hr className="mb-5 border-border" />
            {user && user.role === Role.Common && (
                <div className="mb-6 p-4 rounded-lg bg-muted/80 flex justify-between items-center gap-4 flex-wrap">
                    <p className="text-sm text-foreground max-w-[28rem]">
                        Banner customization is available for{' '}
                        <strong>Legendary</strong> and higher roles. Upgrade to
                        unlock all banners and support the project.
                    </p>
                    <UpgradeButton />
                </div>
            )}
            <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3.5 mb-6">
                {banners.map((banner, index) => {
                    const isSelected = user?.preferences?.banner === banner.id;
                    return (
                        <Banner
                            disabled={index > 0 && !bannersAvailable}
                            key={banner.id}
                            image={`/lorcana/banners/banner-${banner.id}.png`}
                            source={banner.source}
                            selected={isSelected}
                            onClick={() =>
                                bannersAvailable && handleChangeBanner(banner.id)
                            }
                        />
                    );
                })}
            </div>
        </>
    );
}

export default BannersTab;

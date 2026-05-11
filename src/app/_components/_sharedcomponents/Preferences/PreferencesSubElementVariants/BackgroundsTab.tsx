'use client';

import React from 'react';
import GameBackground from '@/app/_components/_sharedcomponents/Preferences/_subComponents/GameBackground';
import { useUser } from '@/app/_contexts/User.context';
import { useChangeBackgroundMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { isBackgroundsAvailable, Role } from '@/app/_utils/roleUtils';
import { backgrounds, backgroundUrl } from '@/app/_constants/constants';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';

function BackgroundsTab() {
    const { user, updateBackground } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeBackground } = useChangeBackgroundMutation();

    const handleChangeBackground = async (backgroundId: string) => {
        try {
            const newBackgroundFromServer = await changeBackground({
                background: backgroundId,
            });
            updateBackground(newBackgroundFromServer);
            await queryClient.invalidateQueries({
                queryKey: USER_QUERY_KEYS.DETAIL,
            });
        } catch (error) {
            console.error('Error changing background:', error);
        }
    };

    const backgroundsAvailable = isBackgroundsAvailable(user?.role as Role | undefined);

    return (
        <>
            <h2 className="mb-2 text-lg font-semibold">Backgrounds</h2>
            <hr className="mb-5 border-border" />
            {user && user.role === Role.Common && (
                <div className="mb-6 p-4 rounded-lg bg-muted/80 flex justify-between items-center gap-4 flex-wrap">
                    <p className="text-sm text-foreground max-w-[28rem]">
                        Background customization is available for{' '}
                        <strong>Legendary</strong> and higher roles. Upgrade to
                        unlock all backgrounds and support the project.
                    </p>
                    <UpgradeButton />
                </div>
            )}
            <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3.5 mb-6">
                {backgrounds.map((bg, index) => {
                    const isSelected = (user?.preferences?.background ?? '1') === bg.id;
                    return (
                        <GameBackground
                            disabled={index > 0 && !backgroundsAvailable}
                            key={bg.id}
                            image={backgroundUrl(bg.id)}
                            source={bg.source}
                            selected={isSelected}
                            onClick={() =>
                                backgroundsAvailable &&
                                handleChangeBackground(bg.id)
                            }
                        />
                    );
                })}
            </div>
        </>
    );
}

export default BackgroundsTab;

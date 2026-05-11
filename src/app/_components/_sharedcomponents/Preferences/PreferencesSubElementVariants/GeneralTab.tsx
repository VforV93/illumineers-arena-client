'use client';

import * as React from 'react';
import { useUser } from '@/app/_contexts/User.context';
import { useEffect, useMemo, useState } from 'react';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    useAssetsCatalogQuery,
    useChangeAvatarMutation,
    useChangeUsernameMutation,
    useUsernameChangeInfoQuery,
} from '@/app/_hooks/queries';
import type { AssetCatalogEntry } from '@/app/_hooks/data/users';
import { validateDiscordUsername } from '@/app/_validators/UsernameValidation/UserValidation';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { roleBenefits } from '@/app/_constants/mockData';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const RARITY_ICON_BY_ROLE: Partial<Record<string, string>> = {
    Common: '/lorcana/rarity/Common.svg',
    Legendary: '/lorcana/rarity/Legendary.svg',
    Enchanted: '/lorcana/rarity/Enchanted.svg',
};

function GeneralTab() {
    const { user, updateUsername, updateAvatar } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeUsername } = useChangeUsernameMutation();
    const { mutateAsync: changeAvatar } = useChangeAvatarMutation();
    const usernameChangeInfoQuery = useUsernameChangeInfoQuery();
    const assetsCatalogQuery = useAssetsCatalogQuery();

    const [username, setUsername] = useState('');
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [errorTitle, setErrorTitle] = useState('Username error');
    const [canSubmitClientSide, setCanSubmitClientSide] = useState(false);
    const [usernamePolicyOverride, setUsernamePolicyOverride] = useState<{
        messageColor: string;
        userUsernameInfo: string;
    } | null>(null);
    const [userErrorSummary, setUserErrorSummary] = useState<string | null>(null);
    const [successfulUsernameChange, setSuccesfulUsernameChange] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<string | undefined>();
    const [showCopiedFeedback, setShowCopiedFeedback] = useState(false);
    const [benefitsDialogOpen, setBenefitsDialogOpen] = useState(false);

    const usersId = user?.id ?? '';

    const handleCopyLink = (userId: string) => {
        navigator.clipboard
            .writeText(userId)
            .then(() => {
                setShowCopiedFeedback(true);
                setTimeout(() => setShowCopiedFeedback(false), 1000);
            })
            .catch(() => {});
    };

    const handleUsernameInputChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const newUsername = e.target.value;
        setUsername(newUsername);
        setSuccesfulUsernameChange(false);
        setUsernamePolicyOverride(null);
        setDeckErrorDetails(undefined);
        const validationError = validateDiscordUsername(newUsername);
        setUserErrorSummary(validationError);
        setCanSubmitClientSide(
            validationError === null && newUsername.trim() !== ''
        );
    };

    const handleChangeUsername = async () => {
        const validationError = validateDiscordUsername(username);
        if (validationError) {
            setUserErrorSummary(validationError);
            setCanSubmitClientSide(false);
            setErrorTitle('Validation Error');
            return;
        }
        setUserErrorSummary(null);
        try {
            const newUsernameFromServer = await changeUsername({
                username: username.trim(),
            });
            setSuccesfulUsernameChange(true);
            setUsernamePolicyOverride({
                messageColor: 'green',
                userUsernameInfo: 'Username successfully changed!',
            });
            setTimeout(() => setSuccesfulUsernameChange(false), 2000);
            updateUsername(newUsernameFromServer);
            await queryClient.invalidateQueries({
                queryKey: USER_QUERY_KEYS.DETAIL,
            });
            usernameChangeInfoQuery.refetch();
        } catch (error) {
            console.error('Error changing username:', error);
            setErrorTitle('Profile error');
            if (error instanceof Error) {
                setUserErrorSummary(error.message);
            } else {
                setUserErrorSummary(
                    'An unexpected error occurred while changing username.'
                );
                setDeckErrorDetails(
                    'Server error when changing username. Please try again later.'
                );
            }
            setSuccesfulUsernameChange(false);
            setCanSubmitClientSide(false);
        }
    };

    const handleChangeAvatar = async (avatar: string) => {
        try {
            const newAvatarFromServer = await changeAvatar({ avatar });
            updateAvatar(newAvatarFromServer);
            await queryClient.invalidateQueries({
                queryKey: USER_QUERY_KEYS.DETAIL,
            });
        } catch (error) {
            console.error('Error changing avatar:', error);
            setErrorTitle('Avatar error');
            if (!(error instanceof Error)) {
                setUserErrorSummary(
                    'An unexpected error occurred while changing avatar.'
                );
                setDeckErrorDetails(
                    'Server error when changing avatar. Please try again later.'
                );
            }
        }
    };

    useEffect(() => {
        const currentUsername = user?.username ?? '';
        const syncId = window.setTimeout(() => {
            setUsername(currentUsername);
            const validationError = validateDiscordUsername(currentUsername);
            setUserErrorSummary(validationError);
            setCanSubmitClientSide(
                validationError === null && currentUsername.trim() !== ''
            );
        }, 0);
        return () => window.clearTimeout(syncId);
    }, [user]);

    const usernameChangeable = usernameChangeInfoQuery.data?.canChange ?? false;

    const queryUsernamePolicy = useMemo(() => {
        if (usernameChangeInfoQuery.error) {
            return {
                messageColor: 'red',
                userUsernameInfo:
                    'Could not retrieve username change policy at this time.',
            };
        }
        const d = usernameChangeInfoQuery.data;
        if (!d) return null;
        return {
            messageColor: d.typeOfMessage,
            userUsernameInfo: d.message,
        };
    }, [usernameChangeInfoQuery.data, usernameChangeInfoQuery.error]);

    const messageColor =
        usernamePolicyOverride?.messageColor ?? queryUsernamePolicy?.messageColor ?? null;
    const userUsernameInfo =
        usernamePolicyOverride?.userUsernameInfo ??
        queryUsernamePolicy?.userUsernameInfo ??
        null;

    const isSubmitDisabled =
        !usernameChangeable ||
        !canSubmitClientSide ||
        username.trim() === (user?.username ?? '').trim();

    const infoColorClass =
        messageColor === 'yellow'
            ? 'text-yellow-500'
            : messageColor === 'green'
              ? 'text-green-600 dark:text-green-400'
              : messageColor === 'red'
                ? 'text-destructive'
                : 'text-muted-foreground';

    return (
        <>
            <section className="mb-14">
                <h2 className="mb-2 text-lg font-semibold">Profile</h2>
                <hr className="mb-5 border-border" />
                <div className="flex flex-col">
                    {user && (
                        <div className="mb-8">
                            <div className="flex items-center gap-3 mb-4 flex-wrap">
                                <div className="flex items-center gap-1 flex-wrap">
                                    <span className="text-lg font-medium">
                                        Role –
                                    </span>
                                    {RARITY_ICON_BY_ROLE[user.role] && (
                                        <img
                                            src={RARITY_ICON_BY_ROLE[user.role]}
                                            alt=""
                                            className="w-[22px] h-[22px] flex-shrink-0"
                                        />
                                    )}
                                    <span
                                        className="text-lg font-medium"
                                        style={{
                                            color:
                                                roles_colors[
                                                    user.role as keyof typeof roles_colors
                                                ],
                                        }}
                                    >
                                        {user.role}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setBenefitsDialogOpen(true)
                                    }
                                    className="w-[18px] h-[18px] min-w-[18px] p-0 text-xs font-bold rounded bg-white/10 text-primary cursor-pointer hover:bg-white/15"
                                    aria-label="View all role benefits"
                                >
                                    ?
                                </button>
                                {user.role !== Role.Enchanted && user.role !== Role.Bot && (
                                    <UpgradeButton />
                                )}
                            </div>
                            {(() => {
                                const profile = assetsCatalogQuery.data?.profile;
                                const equippableIds = new Set(
                                    profile?.available.map((a) => a.id) ?? []
                                );
                                // Standard tier = avatars Common can equip.
                                // Legendary tier = anything else (paid roles only).
                                const standard: AssetCatalogEntry[] = [];
                                const legendary: AssetCatalogEntry[] = [];
                                for (const a of [
                                    ...(profile?.available ?? []),
                                    ...(profile?.roleLocked ?? []),
                                ]) {
                                    if (a.allowedRoles.includes(Role.Common)) {
                                        standard.push(a);
                                    } else {
                                        legendary.push(a);
                                    }
                                }
                                standard.sort((a, b) => a.order - b.order);
                                legendary.sort((a, b) => a.order - b.order);
                                const locked = profile?.locked ?? [];

                                const renderTile = (asset: AssetCatalogEntry, opts: { disabled?: boolean; lockedRedeem?: boolean }) => {
                                    const isSelected = user.preferences?.avatar === asset.id;
                                    const disabled = !!opts.disabled || !equippableIds.has(asset.id);
                                    return (
                                        <button
                                            key={asset.id}
                                            type="button"
                                            onClick={() => !disabled && handleChangeAvatar(asset.id)}
                                            disabled={disabled}
                                            title={opts.lockedRedeem ? 'Redeemable — coming soon' : undefined}
                                            className={cn(
                                                'flex items-center justify-center rounded-lg p-1.5 transition hover:scale-[1.03] hover:bg-white/10',
                                                disabled && 'cursor-not-allowed opacity-50'
                                            )}
                                        >
                                            <PlayerAvatar
                                                avatar={asset.storageKey}
                                                size={72}
                                                borderClassName={
                                                    isSelected
                                                        ? 'border-[3px] border-primary'
                                                        : 'border-2 border-white/30'
                                                }
                                            />
                                        </button>
                                    );
                                };

                                return (
                                    <>
                                        <h3 className="text-base font-semibold">Standard Avatar</h3>
                                        <div className="mt-4 flex flex-row flex-wrap gap-3 pb-6">
                                            {standard.map((a) => renderTile(a, {}))}
                                        </div>
                                        <div className="flex items-start gap-1">
                                            <h3 className="text-base font-semibold">Legendary Avatar</h3>
                                            {user.role === Role.Common && (
                                                <span
                                                    title="Upgrade to Legendary to access more avatar profile images"
                                                    className="inline-flex items-center justify-center w-[18px] h-[18px] min-w-[18px] text-xs font-bold rounded bg-white/10 text-primary cursor-help leading-none"
                                                    aria-label="Upgrade to Legendary to access more avatar profile images"
                                                >
                                                    ?
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-4 flex flex-row flex-wrap gap-3 pb-6">
                                            {legendary.map((a) => renderTile(a, {}))}
                                        </div>
                                        {locked.length > 0 && (
                                            <>
                                                <h3 className="text-base font-semibold">Redeemable Avatars</h3>
                                                <div className="mt-4 flex flex-row flex-wrap gap-3 pb-6">
                                                    {locked.map((a) => renderTile(a, { disabled: true, lockedRedeem: true }))}
                                                </div>
                                            </>
                                        )}
                                    </>
                                );
                            })()}
                        </div>
                    )}
                    {user && (
                        <div className="mb-8">
                            <h3 className="text-base font-semibold">
                                Username
                            </h3>
                            <div className="flex mt-4 gap-0.5">
                                <AppInput
                                    placeholder={
                                        user.username || 'Enter new username'
                                    }
                                    value={username}
                                    onChange={handleUsernameInputChange}
                                    className="rounded-r-none w-80 max-w-[20rem]"
                                />
                                <AppButton
                                    disabled={isSubmitDisabled}
                                    onClick={handleChangeUsername}
                                >
                                    Change Username
                                </AppButton>
                            </div>
                            <div className="mt-2 min-h-10 max-w-[calc(20rem+130px)]">
                                {userErrorSummary && !successfulUsernameChange ? (
                                    <p className="text-sm text-destructive">
                                        {userErrorSummary}
                                        {deckErrorDetails && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setErrorModalOpen(true)
                                                }
                                                className="ml-1 cursor-pointer text-destructive underline"
                                            >
                                                Details
                                            </button>
                                        )}
                                    </p>
                                ) : successfulUsernameChange ? (
                                    <p className="text-sm text-green-600 dark:text-green-400">
                                        Username successfully changed!
                                    </p>
                                ) : userUsernameInfo ? (
                                    <p
                                        className={cn(
                                            'text-sm',
                                            infoColorClass
                                        )}
                                    >
                                        {userUsernameInfo}
                                    </p>
                                ) : null}
                            </div>
                            <p className="mt-4 text-sm text-muted-foreground max-w-[calc(20rem+130px)]">
                                You can change your username as many times as you
                                want during the{' '}
                                <strong>
                                    first week after account creation
                                </strong>
                                . After that, you&apos;re limited to{' '}
                                <strong>one</strong> change every{' '}
                                <strong>month</strong>.
                            </p>
                        </div>
                    )}
                    <h3
                        className={cn(
                            'text-base font-semibold',
                            user ? '' : 'mt-4'
                        )}
                    >
                        Player ID
                    </h3>
                    <div className="flex mt-4 gap-0.5">
                        <AppInput
                            value={usersId}
                            readOnly
                            className="rounded-r-none w-80 max-w-[20rem]"
                        />
                        <AppButton
                            onClick={() => handleCopyLink(usersId)}
                        >
                            Copy Identifier
                        </AppButton>
                    </div>
                    {showCopiedFeedback && (
                        <span className="mt-2 block text-sm text-muted-foreground">
                            Copied!
                        </span>
                    )}
                </div>
            </section>
            <ErrorModal
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorTitle}
                errors={deckErrorDetails}
            />
            <AppDialog
                open={benefitsDialogOpen}
                onOpenChange={setBenefitsDialogOpen}
                title="Role benefits"
                className="max-w-2xl bg-card text-card-foreground max-h-[90vh] overflow-y-auto"
                footer={
                    <AppButton
                        variant="secondary"
                        onClick={() => setBenefitsDialogOpen(false)}
                    >
                        Close
                    </AppButton>
                }
            >
                <div className="flex flex-row gap-4 flex-wrap">
                    {Object.entries(roleBenefits).map(([roleKey, data]) => {
                        const rarityIcon = RARITY_ICON_BY_ROLE[roleKey];
                        const roleColor =
                            roles_colors[
                                roleKey as keyof typeof roles_colors
                            ] ?? 'rgba(255,255,255,0.5)';
                        const isCurrentRole = user?.role === roleKey;
                        return (
                            <div
                                key={roleKey}
                                className={cn(
                                    'flex-1 min-w-[200px] p-3 rounded-xl border',
                                    isCurrentRole
                                        ? 'border-2 bg-white/10'
                                        : 'border-white/20 bg-white/5'
                                )}
                                style={{
                                    borderColor: roleColor,
                                    boxShadow: isCurrentRole
                                        ? `0 0 12px ${roleColor}40`
                                        : undefined,
                                }}
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    {rarityIcon && (
                                        <img
                                            src={rarityIcon}
                                            alt=""
                                            className="w-7 h-7 flex-shrink-0 object-contain"
                                        />
                                    )}
                                    <span
                                        className="font-bold text-sm"
                                        style={{ color: roleColor }}
                                    >
                                        {data.role}
                                    </span>
                                    {isCurrentRole && (
                                        <span
                                            className="ml-auto px-2 py-0.5 rounded text-xs font-semibold border"
                                            style={{
                                                color: roleColor,
                                                borderColor: roleColor,
                                                backgroundColor: 'rgba(255,255,255,0.06)',
                                            }}
                                        >
                                            Your role
                                        </span>
                                    )}
                                </div>
                                <ul className="pl-2 m-0 flex flex-col gap-1.5 text-sm list-none">
                                    {data.benefits.map((b, i) => {
                                        const [title, description] = b.includes(
                                            ' — '
                                        )
                                            ? b.split(' — ', 2)
                                            : [b, null];
                                        return (
                                            <li
                                                key={i}
                                                className="text-primary leading-snug"
                                            >
                                                <span className="font-semibold text-foreground">
                                                    {title}
                                                </span>
                                                {description && (
                                                    <span> — {description}</span>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </AppDialog>
        </>
    );
}

export default GeneralTab;

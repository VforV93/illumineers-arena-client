'use client';

import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/_contexts/User.context';
import {
    useAssetsCatalogQuery,
    useChangeAvatarMutation,
    useChangeCardbackMutation,
    useChangeUsernameMutation,
    useUsernameChangeInfoQuery,
} from '@/app/_hooks/queries';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import type { AssetCatalogEntry } from '@/app/_hooks/data/users';
import { validateDiscordUsername } from '@/app/_validators/UsernameValidation/UserValidation';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import { CDN_ENDPOINT_CATALOG } from '@/app/_utils/s3Utils';
import { cn } from '@/lib/utils';

import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import CardBack from '@/app/_components/_sharedcomponents/Preferences/_subComponents/CardBack';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/app/_components/ui/tabs';
import { roleBenefits } from '@/app/_constants/mockData';

const RARITY_ICON_BY_ROLE: Partial<Record<string, string>> = {
    Common: '/lorcana/rarity/Common.svg',
    Legendary: '/lorcana/rarity/Legendary.svg',
    Enchanted: '/lorcana/rarity/Enchanted.svg',
};

type ProfileSection =
    | 'avatar'
    | 'username'
    | 'cardback'
    | 'banner'
    | 'background'
    | 'dice';

function ComingSoonSection({
    title,
    description,
    icon,
}: {
    title: string;
    description: string;
    icon: string;
}) {
    return (
        <div className="rounded-xl border border-dashed border-white/15 bg-muted/20 p-10 text-center">
            <div className="text-4xl mb-2 opacity-70" aria-hidden>
                {icon}
            </div>
            <h3 className="text-base font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                {description}
            </p>
            <span className="inline-block mt-3 px-2 py-0.5 rounded text-xs font-semibold bg-white/10 text-primary">
                Coming soon
            </span>
        </div>
    );
}

function SectionTrigger({
    value,
    label,
    soon,
}: {
    value: string;
    label: string;
    soon?: boolean;
}) {
    return (
        <TabsTrigger
            value={value}
            className="flex items-center gap-1.5 data-[state=active]:bg-[var(--sidebar-accent)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]"
        >
            <span>{label}</span>
            {soon && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/10 text-primary leading-none">
                    Soon
                </span>
            )}
        </TabsTrigger>
    );
}

function ProfileTab() {
    const { user, updateUsername, updateAvatar, updateCardback } = useUser();
    const queryClient = useQueryClient();

    const { mutateAsync: changeUsername } = useChangeUsernameMutation();
    const { mutateAsync: changeAvatar } = useChangeAvatarMutation();
    const { mutateAsync: changeCardback } = useChangeCardbackMutation();
    const usernameChangeInfoQuery = useUsernameChangeInfoQuery();
    const assetsCatalogQuery = useAssetsCatalogQuery();

    const [section, setSection] = useState<ProfileSection>('avatar');
    const [benefitsDialogOpen, setBenefitsDialogOpen] = useState(false);

    // ---- Username state (transferred from GeneralTab) ----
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

    // ---- Avatar handlers ----
    const handleChangeAvatar = async (avatarId: string) => {
        try {
            const newAvatarFromServer = await changeAvatar({ avatar: avatarId });
            updateAvatar(newAvatarFromServer);
            await queryClient.invalidateQueries({
                queryKey: USER_QUERY_KEYS.DETAIL,
            });
        } catch (error) {
            console.error('Error changing avatar:', error);
        }
    };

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

    // ---- Catalog buckets ----
    const profileCatalog = assetsCatalogQuery.data?.profile;
    const cardbackCatalog = assetsCatalogQuery.data?.cardback;

    const profileEquippableIds = useMemo(
        () => new Set(profileCatalog?.available.map((a) => a.id) ?? []),
        [profileCatalog]
    );

    const { standardAvatars, legendaryAvatars, lockedAvatars } = useMemo(() => {
        const standard: AssetCatalogEntry[] = [];
        const legendary: AssetCatalogEntry[] = [];
        for (const a of [
            ...(profileCatalog?.available ?? []),
            ...(profileCatalog?.roleLocked ?? []),
        ]) {
            if (a.allowedRoles.includes(Role.Common)) {
                standard.push(a);
            } else {
                legendary.push(a);
            }
        }
        standard.sort((a, b) => a.order - b.order);
        legendary.sort((a, b) => a.order - b.order);
        return {
            standardAvatars: standard,
            legendaryAvatars: legendary,
            lockedAvatars: profileCatalog?.locked ?? [],
        };
    }, [profileCatalog]);

    const cardbackEquippableIds = useMemo(
        () => new Set(cardbackCatalog?.available.map((a) => a.id) ?? []),
        [cardbackCatalog]
    );

    const visibleCardbacks = useMemo(
        () =>
            [
                ...(cardbackCatalog?.available ?? []),
                ...(cardbackCatalog?.roleLocked ?? []),
            ].sort((a, b) => a.order - b.order),
        [cardbackCatalog]
    );
    const lockedCardbacks = cardbackCatalog?.locked ?? [];

    // Header preview avatar: lookup storageKey from catalog by current id
    const currentAvatarStorageKey = useMemo(() => {
        const id = user?.preferences?.avatar;
        if (!id || !profileCatalog) return undefined;
        const all = [
            ...profileCatalog.available,
            ...profileCatalog.roleLocked,
            ...profileCatalog.locked,
        ];
        return all.find((a) => a.id === id)?.storageKey;
    }, [user, profileCatalog]);

    if (!user) return null;

    const headerRoleRarityIcon = RARITY_ICON_BY_ROLE[user.role];

    const renderAvatarTile = (
        asset: AssetCatalogEntry,
        opts: { lockedRedeem?: boolean }
    ) => {
        const isSelected = user.preferences?.avatar === asset.id;
        const disabled = !profileEquippableIds.has(asset.id);
        return (
            <button
                key={asset.id}
                type="button"
                onClick={() => !disabled && !isSelected && handleChangeAvatar(asset.id)}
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
            <section>
                <h2 className="mb-2 text-lg font-semibold">Profile</h2>
                <hr className="mb-5 border-border" />

                {/* Header preview */}
                <div
                    className="rounded-xl border border-border bg-card p-4 flex items-center gap-4 mb-6"
                    style={{
                        boxShadow: `0 0 24px ${
                            roles_colors[user.role as keyof typeof roles_colors]
                        }22`,
                    }}
                >
                    <PlayerAvatar
                        avatar={currentAvatarStorageKey}
                        size={88}
                        role={user.role}
                    />
                    <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-semibold truncate">
                            {user.username}
                        </h3>
                        <div className="mt-0.5 flex items-center gap-2 flex-wrap">
                            {headerRoleRarityIcon && (
                                <Image
                                    src={headerRoleRarityIcon}
                                    alt=""
                                    width={18}
                                    height={18}
                                    className="w-[18px] h-[18px] flex-shrink-0"
                                />
                            )}
                            <span
                                className="text-sm font-semibold"
                                style={{
                                    color:
                                        roles_colors[
                                            user.role as keyof typeof roles_colors
                                        ],
                                }}
                            >
                                {user.role}
                            </span>
                            <button
                                type="button"
                                onClick={() => setBenefitsDialogOpen(true)}
                                className="w-[16px] h-[16px] min-w-[16px] p-0 text-xs font-bold rounded bg-white/10 text-primary cursor-pointer hover:bg-white/15"
                                aria-label="View all role benefits"
                            >
                                ?
                            </button>
                            {user.role !== Role.Enchanted &&
                                user.role !== Role.Bot && <UpgradeButton />}
                        </div>
                        {/* Banner placeholder strip */}
                        <div
                            className="mt-3 h-7 rounded-md border border-dashed border-white/15 bg-gradient-to-r from-white/5 via-white/10 to-white/5 flex items-center justify-center"
                            aria-hidden
                        >
                            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                                Banner — coming soon
                            </span>
                        </div>
                    </div>
                </div>

                {/* Sub-tabs */}
                <Tabs
                    value={section}
                    onValueChange={(v) => setSection(v as ProfileSection)}
                >
                    <TabsList className="flex w-full flex-wrap h-auto gap-1 bg-transparent p-1">
                        <SectionTrigger value="avatar" label="Avatar" />
                        <SectionTrigger value="username" label="Username" />
                        <SectionTrigger value="cardback" label="Cardback" />
                        <SectionTrigger value="banner" label="Banner" soon />
                        <SectionTrigger
                            value="background"
                            label="Background"
                            soon
                        />
                        <SectionTrigger value="dice" label="Dice" soon />
                    </TabsList>

                    {/* Avatar */}
                    <TabsContent value="avatar" className="mt-4">
                        <h3 className="text-base font-semibold">
                            Standard Avatars
                        </h3>
                        <div className="mt-3 flex flex-row flex-wrap gap-3 pb-6">
                            {standardAvatars.map((a) =>
                                renderAvatarTile(a, {})
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold">
                                Legendary Avatars
                            </h3>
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
                        <div className="mt-3 flex flex-row flex-wrap gap-3 pb-6">
                            {legendaryAvatars.map((a) =>
                                renderAvatarTile(a, {})
                            )}
                        </div>
                        {lockedAvatars.length > 0 && (
                            <>
                                <h3 className="text-base font-semibold">
                                    Redeemable Avatars
                                </h3>
                                <div className="mt-3 flex flex-row flex-wrap gap-3 pb-6">
                                    {lockedAvatars.map((a) =>
                                        renderAvatarTile(a, {
                                            lockedRedeem: true,
                                        })
                                    )}
                                </div>
                            </>
                        )}
                    </TabsContent>

                    {/* Username */}
                    <TabsContent value="username" className="mt-4">
                        <h3 className="text-base font-semibold">Username</h3>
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
                            <strong>first week after account creation</strong>.
                            After that, you&apos;re limited to{' '}
                            <strong>one</strong> change every{' '}
                            <strong>month</strong>.
                        </p>
                    </TabsContent>

                    {/* Cardback */}
                    <TabsContent value="cardback" className="mt-4">
                        <h3 className="text-base font-semibold mb-3">
                            Cardbacks
                        </h3>
                        {user.role === Role.Common && (
                            <div className="mb-6 p-4 rounded-lg bg-muted/80 flex justify-between items-center gap-4 flex-wrap">
                                <p className="text-sm text-foreground max-w-[28rem]">
                                    Card back customization is available for{' '}
                                    <strong>Legendary</strong> and higher
                                    roles. Upgrade to unlock all card backs and
                                    support the project.
                                </p>
                                <UpgradeButton />
                            </div>
                        )}
                        <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3.5 mb-6">
                            {visibleCardbacks.map((cardback) => {
                                const isSelected =
                                    user.preferences?.cardback === cardback.id;
                                const disabled = !cardbackEquippableIds.has(
                                    cardback.id
                                );
                                return (
                                    <CardBack
                                        disabled={disabled}
                                        key={cardback.id}
                                        image={`${CDN_ENDPOINT_CATALOG}/${cardback.storageKey}`}
                                        source={cardback.label ?? cardback.id}
                                        selected={isSelected}
                                        onClick={() =>
                                            !disabled && !isSelected
                                            && handleChangeCardback(cardback.id)
                                        }
                                    />
                                );
                            })}
                        </div>
                        {lockedCardbacks.length > 0 && (
                            <>
                                <h3 className="text-base font-semibold mb-3">
                                    Redeemable Cardbacks
                                </h3>
                                <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3.5 mb-6">
                                    {lockedCardbacks.map((cardback) => (
                                        <CardBack
                                            disabled
                                            key={cardback.id}
                                            image={`${CDN_ENDPOINT_CATALOG}/${cardback.storageKey}`}
                                            source={
                                                cardback.label ?? cardback.id
                                            }
                                            selected={false}
                                            onClick={() => undefined}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </TabsContent>

                    <TabsContent value="banner" className="mt-4">
                        <ComingSoonSection
                            title="Profile Banner"
                            description="Customize the banner shown on your profile and at the top of in-game player cards. Personal banners will be unlockable through events and roles."
                            icon="🏳️"
                        />
                    </TabsContent>

                    <TabsContent value="background" className="mt-4">
                        <ComingSoonSection
                            title="Game Background"
                            description="Choose the playmat / background that decorates your side of the table during a match. Themed backgrounds are on the way."
                            icon="🖼️"
                        />
                    </TabsContent>

                    <TabsContent value="dice" className="mt-4">
                        <ComingSoonSection
                            title="Dice Skins"
                            description="Pick custom dice skins for in-game rolls. Stylish dice are coming with a future drop."
                            icon="🎲"
                        />
                    </TabsContent>
                </Tabs>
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
                        const isCurrentRole = user.role === roleKey;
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
                                        <Image
                                            src={rarityIcon}
                                            alt=""
                                            width={28}
                                            height={28}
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
                                                backgroundColor:
                                                    'rgba(255,255,255,0.06)',
                                            }}
                                        >
                                            Your role
                                        </span>
                                    )}
                                </div>
                                <ul className="pl-2 m-0 flex flex-col gap-1.5 text-sm list-none">
                                    {data.benefits.map((b, i) => {
                                        const [title, description] =
                                            b.includes(' — ')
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
                                                    <span>
                                                        {' '}
                                                        — {description}
                                                    </span>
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

export default ProfileTab;

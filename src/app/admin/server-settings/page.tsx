'use client';

import { useState } from 'react';
import {
    useUserQuery,
    useRuntimeSettings,
    useRuntimeSettingsMutation,
    dateTimeLocalToIso,
} from '@/app/_hooks/queries';
import { useLorcanaSetsQuery } from '@/app/_hooks/queries/useLorcanaSetsQuery';
import { useRankingQuery } from '@/app/_hooks/queries/useRankingQuery';
import { useRankingConfigReloadMutation } from '@/app/_hooks/queries/useRankingConfigReloadMutation';
import { useCatalogRefreshMutation } from '@/app/_hooks/queries';
import { isSuperModRole } from '@/app/_utils/roleUtils';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/app/_components/ui/card';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { DateTimePicker } from '@/app/_components/ui/date-time-picker';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { RankingConfigSection } from './RankingConfigSection';
import { WeeklyRewardConfigSection } from './WeeklyRewardConfigSection';
import { SeasonConfigSection } from './SeasonConfigSection';

export default function ServerSettingsPage() {
    const { user, isLoading: isUserLoading } = useUserQuery();

    const isSuperMod = isSuperModRole(user?.role);

    const [validationError, setValidationError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);

    const {
        settings,
        maxOngoingGames,
        maintenanceAtLocal,
        setMaxOngoingGames,
        setMaintenanceAtLocal,
        gameFormatLastUpdatedAtLocal,
        setGameFormatLastUpdatedAtLocal,
        currentSetId,
        setCurrentSetId,
        isLoading: isRuntimeSettingsLoading,
        error: runtimeSettingsError,
    } = useRuntimeSettings(!!isSuperMod);

    const { data: lorcanaSets, isLoading: isSetsLoading } = useLorcanaSetsQuery(!!isSuperMod);

    const { mutate: saveSettings, isPending: isSavingSettings, error: saveSettingsError } = useRuntimeSettingsMutation();

    const { tierConfig } = useRankingQuery();
    const { mutateAsync: reloadRankingConfigMutation } = useRankingConfigReloadMutation();
    const reloadRankingConfig = async (): Promise<void> => {
        await reloadRankingConfigMutation();
    };

    const {
        mutate: refreshCatalog,
        isPending: isRefreshingCatalog,
        error: refreshCatalogError,
        data: refreshCatalogResult,
    } = useCatalogRefreshMutation();

    const setOptions = (lorcanaSets ?? []).map((s) => ({
        value: s.id,
        label: `${s.setName} (${s.abbreviation})`,
    }));

    const handleSave = () => {
        setValidationError(null);
        setInfo(null);

        const parsed = Number(maxOngoingGames);
        if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < -1 || parsed > 500) {
            setValidationError('maxOngoingGames must be an integer between -1 and 500 (-1 = unlimited)');
            return;
        }

        const maintenanceAtIso = dateTimeLocalToIso(maintenanceAtLocal);
        if (maintenanceAtLocal && !maintenanceAtIso) {
            setValidationError('maintenanceAt must be a valid date/time, or empty to clear');
            return;
        }

        const gameFormatLastUpdatedAtIso = dateTimeLocalToIso(gameFormatLastUpdatedAtLocal);
        if (gameFormatLastUpdatedAtLocal && !gameFormatLastUpdatedAtIso) {
            setValidationError('Game format last updated must be a valid date/time, or empty to clear');
            return;
        }

        saveSettings(
            {
                maxOngoingGames: parsed,
                maintenanceAt: maintenanceAtIso,
                gameFormatLastUpdatedAt: gameFormatLastUpdatedAtIso,
                currentSetId: currentSetId || undefined,
            },
            { onSuccess: () => setInfo('Saved. New value is live immediately.') }
        );
    };

    return (
        <div className="min-h-screen bg-cover bg-center flex flex-col">
            <div className="flex flex-wrap justify-center items-start flex-1 px-4 py-8 gap-6">
                <Card className="w-full max-w-[560px] overflow-hidden rounded-xl border border-white/12 bg-[rgba(12,12,12,0.92)] text-white shadow-2xl backdrop-blur-sm">
                    <CardHeader className="space-y-1.5 pb-4 border-b border-white/10">
                        <CardTitle className="text-xl font-semibold tracking-tight text-white">
                            Server settings
                        </CardTitle>
                        <CardDescription className="text-white/60 text-sm">
                            Live runtime settings for this instance (SuperMod only).
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="pt-6 space-y-4">
                        {isUserLoading && (
                            <div className="rounded-lg px-4 py-3 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm" role="alert">
                                Loading user…
                            </div>
                        )}

                        {!isUserLoading && !user && (
                            <div className="rounded-lg px-4 py-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm" role="alert">
                                You must be signed in to access this page.
                            </div>
                        )}

                        {!isUserLoading && user && !isSuperMod && (
                            <div className="rounded-lg px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-300 text-sm" role="alert">
                                Forbidden: SuperMod role required.
                            </div>
                        )}

                        {isSuperMod && isRuntimeSettingsLoading && (
                            <div className="rounded-lg px-4 py-3 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm" role="alert">
                                Loading settings…
                            </div>
                        )}

                        {(validationError || saveSettingsError || runtimeSettingsError) && (
                            <div className="rounded-lg px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-300 text-sm" role="alert">
                                {validationError ||
                                    saveSettingsError?.message ||
                                    (runtimeSettingsError as Error)?.message ||
                                    'Failed to load settings'}
                            </div>
                        )}
                        {isSuperMod && (
                            <>
                                <div className="flex flex-wrap items-start justify-center gap-2">
                                    <AppInput
                                        label="Max ongoing games"
                                        helperText="Use -1 for unlimited"
                                        value={maxOngoingGames}
                                        onChange={(e) => setMaxOngoingGames(e.target.value)}
                                        type="number"
                                        min={-1}
                                        max={500}
                                        step={1}
                                        className="max-w-[140px] shrink-0"
                                    />
                                    <div className="space-y-2 shrink-1">
                                        <label className="text-sm font-medium text-white/90 block">
                                            Maintenance window (local time)
                                        </label>
                                        <DateTimePicker
                                            value={maintenanceAtLocal}
                                            onChange={setMaintenanceAtLocal}
                                            placeholder="Pick date and time"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/90 block">
                                        Game format last updated (local time)
                                    </label>
                                    <div className="flex flex-wrap gap-2 items-center">
                                        <DateTimePicker
                                            value={gameFormatLastUpdatedAtLocal}
                                            onChange={setGameFormatLastUpdatedAtLocal}
                                            placeholder="Pick date and time (or leave empty)"
                                        />
                                        {gameFormatLastUpdatedAtLocal && (
                                            <span className="text-xs text-white/60">
                                                Pending value:{' '}
                                                {new Date(dateTimeLocalToIso(gameFormatLastUpdatedAtLocal) ?? '').toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/90 block">
                                        Current set
                                    </label>
                                    <AppSelect
                                        value={currentSetId || undefined}
                                        onValueChange={setCurrentSetId}
                                        placeholder={isSetsLoading ? 'Loading sets…' : 'Select a set…'}
                                        options={setOptions}
                                        disabled={isSetsLoading}
                                        className="w-full"
                                    />
                                </div>

                                <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                                    <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-1.5">
                                        Current values
                                    </p>
                                    <p className="text-sm text-white/80">
                                        Max games: <span className="font-medium text-white">{settings?.maxOngoingGames ?? '—'}</span>
                                        {' · '}
                                        Maintenance: {settings?.maintenanceAt
                                            ? <span className="font-medium text-white">{new Date(settings.maintenanceAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                            : <span className="text-white/50">none</span>
                                        }
                                    </p>
                                    <p className="text-xs text-white/60 mt-1.5">
                                        Game format last updated:{' '}
                                        {settings?.gameFormatLastUpdatedAt
                                            ? new Date(settings.gameFormatLastUpdatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
                                            : '—'}
                                    </p>
                                    <p className="text-xs text-white/60 mt-1">
                                        Current set:{' '}
                                        {settings?.currentSetId
                                            ? (setOptions.find((o) => o.value === settings.currentSetId)?.label ?? settings.currentSetId)
                                            : '—'}
                                    </p>
                                </div>
                            </>
                        )}
                    </CardContent>

                    {isSuperMod && (
                        <CardFooter className="pt-4 pb-6 border-t border-white/10 flex flex-wrap items-center gap-3">
                            <AppButton
                                onClick={handleSave}
                                disabled={isSavingSettings}
                                className="min-w-[100px]"
                            >
                                {isSavingSettings ? 'Saving…' : 'Save'}
                            </AppButton>
                            <AppButton
                                onClick={() => refreshCatalog()}
                                disabled={isRefreshingCatalog}
                                className="min-w-[160px]"
                                title="Refreshes the cosmetics catalog from canonical definitions (idempotent)."
                            >
                                {isRefreshingCatalog ? 'Refreshing…' : 'Refresh cosmetics catalog'}
                            </AppButton>
                            {info ? (
                                <span className="text-xs text-emerald-400">
                                    {info}
                                </span>
                            ) : refreshCatalogError ? (
                                <span className="text-xs text-red-300">
                                    Failed to refresh catalog: {(refreshCatalogError as Error).message}
                                </span>
                            ) : refreshCatalogResult ? (
                                <span className="text-xs text-emerald-400">
                                    Refreshed {refreshCatalogResult.count} cosmetic items.
                                </span>
                            ) : (
                                <span className="text-xs text-white/40">
                                    Changes apply immediately after save.
                                </span>
                            )}
                        </CardFooter>
                    )}
                </Card>

                {isSuperMod && (
                    <div className="flex flex-col gap-6 w-full max-w-[560px]">
                        {/* Ranking Configuration */}
                        <Card className="overflow-hidden rounded-xl border border-white/12 bg-[rgba(12,12,12,0.92)] text-white shadow-2xl backdrop-blur-sm">
                            <CardContent className="pt-6">
                                {tierConfig ? (
                                    <RankingConfigSection
                                        tierProgression={tierConfig.tierProgression}
                                        streakBonuses={tierConfig.streakBonuses}
                                        version={tierConfig.version}
                                        isActive={tierConfig.isActive}
                                        validFrom={tierConfig.validFrom}
                                        validTo={tierConfig.validTo}
                                        setId={tierConfig.setId}
                                        onReload={reloadRankingConfig}
                                    />
                                ) : (
                                    <p className="text-xs text-white/50 py-2">Loading ranking configuration…</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Weekly Reward Configuration */}
                        <Card className="overflow-hidden rounded-xl border border-white/12 bg-[rgba(12,12,12,0.92)] text-white shadow-2xl backdrop-blur-sm">
                            <CardContent className="pt-6">
                                {tierConfig?.weeklyRewardConfig ? (
                                    <WeeklyRewardConfigSection config={tierConfig.weeklyRewardConfig} />
                                ) : (
                                    <p className="text-xs text-white/50 py-2">
                                        {tierConfig ? 'Weekly reward config not configured.' : 'Loading…'}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Season Configuration */}
                        <Card className="overflow-hidden rounded-xl border border-white/12 bg-[rgba(12,12,12,0.92)] text-white shadow-2xl backdrop-blur-sm">
                            <CardContent className="pt-6">
                                {tierConfig?.seasonConfig ? (
                                    <SeasonConfigSection config={tierConfig.seasonConfig} />
                                ) : (
                                    <p className="text-xs text-white/50 py-2">
                                        {tierConfig ? 'Season config not configured.' : 'Loading…'}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
}



'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    useUserQuery,
    useRuntimeSettings,
    useRuntimeSettingsMutation,
    dateTimeLocalToIso,
} from '@/app/_hooks/queries';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { TITLE } from '@/app/_utils/commonStrings';
import { isSuperModRole } from '@/app/_utils/roleUtils';
import { Card } from '@/app/_components/ui/card';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';

export default function ServerSettingsPage() {
    const router = useRouter();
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
        isLoading: isRuntimeSettingsLoading,
        error: runtimeSettingsError,
    } = useRuntimeSettings(!!isSuperMod);

    const { mutate: saveSettings, isPending: isSavingSettings, error: saveSettingsError } = useRuntimeSettingsMutation();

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

        saveSettings({ maxOngoingGames: parsed, maintenanceAt: maintenanceAtIso },
            { onSuccess: () => setInfo('Saved. New value is live immediately.') }
        );
    };

    return (
        <div 
            className="h-screen overflow-hidden bg-cover bg-center grid"
            style={{
                backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            }}
        >
            <h1 
                className="ml-[60px] text-[2.5em] font-semibold text-white self-start mt-2.5 cursor-pointer z-[2]"
                onClick={() => router.push('/')}
            >
                {TITLE}
            </h1>

            <div className="flex justify-center items-start mt-10 px-2">
                <Card className="w-full max-w-[720px] p-6 bg-[rgba(10,10,10,0.75)] text-white border border-white/12">
                    <h2 className="mb-1 text-xl font-semibold">
                        Server settings
                    </h2>
                    <p className="opacity-85 text-sm">
                        Live runtime settings for this single server instance (SuperMod only).
                    </p>

                    {isUserLoading && (
                        <div className="mt-2 p-3 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-600 dark:text-blue-400" role="alert">
                            Loading user…
                        </div>
                    )}

                    {!isUserLoading && !user && (
                        <div className="mt-2 p-3 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400" role="alert">
                            You must be signed in to access this page.
                        </div>
                    )}

                    {!isUserLoading && user && !isSuperMod && (
                        <div className="mt-2 p-3 rounded-md bg-destructive/15 border border-destructive/30 text-destructive" role="alert">
                            Forbidden: SuperMod role required.
                        </div>
                    )}

                    {isSuperMod && isRuntimeSettingsLoading && (
                        <div className="mt-2 p-3 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-600 dark:text-blue-400" role="alert">
                            Loading settings…
                        </div>
                    )}

                    {(validationError || saveSettingsError || runtimeSettingsError) && (
                        <div className="mt-2 p-3 rounded-md bg-destructive/15 border border-destructive/30 text-destructive" role="alert">
                            {validationError ||
                                saveSettingsError?.message ||
                                (runtimeSettingsError as Error)?.message ||
                                'Failed to load settings'}
                        </div>
                    )}
                    {info && (
                        <div className="mt-2 p-3 rounded-md bg-green-500/15 border border-green-500/30 text-green-600 dark:text-green-400" role="alert">
                            {info}
                        </div>
                    )}

                    {isSuperMod && (
                        <div className="flex gap-2 mt-2 flex-wrap items-center">
                            <AppInput
                                label="Max ongoing games (-1 = unlimited)"
                                value={maxOngoingGames}
                                onChange={(e) => setMaxOngoingGames(e.target.value)}
                                type="number"
                                min={-1}
                                max={500}
                                step={1}
                                className="w-[220px]"
                            />
                            <AppInput
                                label="Maintenance at (local time)"
                                value={maintenanceAtLocal}
                                onChange={(e) => setMaintenanceAtLocal(e.target.value)}
                                type="datetime-local"
                                className="w-[260px]"
                            />
                            <AppButton
                                onClick={handleSave}
                                disabled={isSavingSettings}
                            >
                                {isSavingSettings ? 'Saving…' : 'Save'}
                            </AppButton>
                            <AppButton
                                variant="secondary"
                                onClick={() => setMaintenanceAtLocal('')}
                                disabled={isSavingSettings}
                            >
                                Clear maintenance
                            </AppButton>
                            <p className="opacity-90 text-sm">
                                Current max: {settings?.maxOngoingGames ?? '—'} | Maintenance: {settings?.maintenanceAt ?? 'none'}
                            </p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}


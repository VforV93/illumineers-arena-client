import { format, isValid, parse, parseISO } from 'date-fns';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/app/_hooks/data/apiClient';
import { RUNTIME_SETTINGS_QUERY_KEYS } from './queryKeys';

export type RuntimeSettings = {
    maxOngoingGames: number;
    maintenanceAt: string | null;
    gameFormatLastUpdatedAt: string | null;
    currentSetId?: string;
};

/** Alias for mutation payload; same shape as RuntimeSettings. */
export type RuntimeSettingsPayload = RuntimeSettings;

type RuntimeSettingsResponse = { success: boolean; settings: RuntimeSettings };

function isoToDateTimeLocal(iso: string): string {
    const d = parseISO(iso);
    if (Number.isNaN(d.getTime())) return '';
    return format(d, "yyyy-MM-dd'T'HH:mm");
}

/** Converts a datetime-local string (YYYY-MM-DDTHH:mm) to ISO 8601. */
export function dateTimeLocalToIso(value: string): string | null {
    if (!value) return null;
    const d = parse(value, "yyyy-MM-dd'T'HH:mm", new Date());
    if (!isValid(d)) return null;
    return d.toISOString();
}

async function fetchRuntimeSettings(): Promise<RuntimeSettings> {
    const res = await apiClient.get<RuntimeSettingsResponse>('/runtime-settings');
    return res.settings;
}

async function saveRuntimeSettings(payload: RuntimeSettingsPayload): Promise<RuntimeSettings> {
    const res = await apiClient.post<RuntimeSettingsResponse>('/admin/runtime-settings', payload);
    return res.settings;
}

/**
 * Hook to fetch runtime settings (SuperMod only).
 * Only runs when enabled is true (e.g. when user is SuperMod).
 */
export function useRuntimeSettingsQuery(enabled: boolean) {
    return useQuery<RuntimeSettings>({
        queryKey: RUNTIME_SETTINGS_QUERY_KEYS.ALL,
        queryFn: fetchRuntimeSettings,
        enabled,
        staleTime: 60 * 1000, // 1 min – settings don't change often
        retry: 0, // fail fast on 403 / auth
    });
}

/**
 * Mutation to save runtime settings. On success, updates the query cache so form state stays in sync.
 */
export function useRuntimeSettingsMutation() {
    const queryClient = useQueryClient();

    return useMutation<RuntimeSettings, Error, RuntimeSettingsPayload>({
        mutationFn: saveRuntimeSettings,
        onSuccess: (data) => {
            queryClient.setQueryData(RUNTIME_SETTINGS_QUERY_KEYS.ALL, data);
        },
    });
}

export type RuntimeSettingsFormState = {
    settings: RuntimeSettings | null;
    maxOngoingGames: string;
    maintenanceAtLocal: string;
    gameFormatLastUpdatedAtLocal: string;
    currentSetId: string;
    setMaxOngoingGames: (v: string) => void;
    setMaintenanceAtLocal: (v: string) => void;
    setGameFormatLastUpdatedAtLocal: (v: string) => void;
    setCurrentSetId: (v: string) => void;
};

/**
 * Hook that holds form state for runtime settings and syncs it when query data loads or updates.
 */
export function useRuntimeSettingsFormState(data: RuntimeSettings | undefined): RuntimeSettingsFormState {
    const [settings, setSettings] = useState<RuntimeSettings | null>(null);
    const [maxOngoingGames, setMaxOngoingGames] = useState<string>('');
    const [maintenanceAtLocal, setMaintenanceAtLocal] = useState<string>('');
    const [gameFormatLastUpdatedAtLocal, setGameFormatLastUpdatedAtLocal] = useState<string>('');
    const [currentSetId, setCurrentSetId] = useState<string>('');

    useEffect(() => {
        if (!data) return;
        setSettings(data);
        setMaxOngoingGames(String(data.maxOngoingGames));
        setMaintenanceAtLocal(data.maintenanceAt ? isoToDateTimeLocal(data.maintenanceAt) : '');
        setGameFormatLastUpdatedAtLocal(data.gameFormatLastUpdatedAt ? isoToDateTimeLocal(data.gameFormatLastUpdatedAt) : '');
        setCurrentSetId(data.currentSetId ?? '');
    }, [data]);

    return {
        settings,
        maxOngoingGames,
        maintenanceAtLocal,
        gameFormatLastUpdatedAtLocal,
        currentSetId,
        setMaxOngoingGames,
        setMaintenanceAtLocal,
        setGameFormatLastUpdatedAtLocal,
        setCurrentSetId,
    };
}

export type UseRuntimeSettingsResult = ReturnType<typeof useRuntimeSettingsQuery> & RuntimeSettingsFormState;

/**
 * Unified hook: fetches runtime settings (when enabled) and keeps form state in sync with the result.
 */
export function useRuntimeSettings(enabled: boolean): UseRuntimeSettingsResult {
    const query = useRuntimeSettingsQuery(enabled);
    const formState = useRuntimeSettingsFormState(query.data);
    return { ...query, ...formState };
}

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/app/_hooks/data/apiClient';
import { useUserQuery } from '@/app/_hooks/queries/useUserQuery';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { DISCLAIMER, TITLE } from '@/app/_utils/commonStrings';

type RuntimeSettings = {
    maxOngoingGames: number;
    maintenanceAt: string | null;
};

export default function ServerSettingsPage() {
    const router = useRouter();
    const { user, isLoading: isUserLoading } = useUserQuery();

    const isSuperMod = useMemo(() => user?.role === 'SuperMod', [user?.role]);

    const [settings, setSettings] = useState<RuntimeSettings | null>(null);
    const [maxOngoingGames, setMaxOngoingGames] = useState<string>('');
    const [maintenanceAtLocal, setMaintenanceAtLocal] = useState<string>(''); // `datetime-local` value
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const isoToDateTimeLocal = (iso: string): string => {
        const d = new Date(iso);
        if (!Number.isFinite(d.getTime())) return '';
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const dateTimeLocalToIso = (value: string): string | null => {
        if (!value) return null;
        const d = new Date(value);
        if (!Number.isFinite(d.getTime())) return null;
        return d.toISOString();
    };

    const styles = {
        mainContainer: {
            height: '100vh',
            overflow: 'hidden',
            backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'grid',
        },
        title: {
            ml: '60px',
            fontSize: '2.5em',
            fontWeight: '600',
            color: 'white',
            alignSelf: 'flex-start',
            mt: '10px',
            cursor: 'pointer',
            zIndex: 2,
        },
        content: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            mt: '40px',
            px: 2,
        },
        panel: {
            width: 'min(720px, 100%)',
            p: 3,
            backgroundColor: 'rgba(10, 10, 10, 0.75)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.12)',
        },
        row: {
            display: 'flex',
            gap: 2,
            mt: 2,
            flexWrap: 'wrap' as const,
            alignItems: 'center',
        },
        disclaimer: {
            position: 'absolute' as const,
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center' as const,
            fontSize: '0.90rem',
            color: 'white',
        },
    };

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setError(null);
            setInfo(null);

            if (!isSuperMod) {
                return;
            }

            try {
                const res = await apiClient.get<{ success: boolean; settings: RuntimeSettings }>('/admin/runtime-settings');
                if (cancelled) return;
                setSettings(res.settings);
                setMaxOngoingGames(String(res.settings.maxOngoingGames));
                setMaintenanceAtLocal(res.settings.maintenanceAt ? isoToDateTimeLocal(res.settings.maintenanceAt) : '');
            } catch (e) {
                if (cancelled) return;
                setError((e as Error).message || 'Failed to load settings');
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, [isSuperMod]);

    const handleSave = async () => {
        setError(null);
        setInfo(null);

        const parsed = Number(maxOngoingGames);
        if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < -1 || parsed > 500) {
            setError('maxOngoingGames must be an integer between -1 and 500 (-1 = unlimited)');
            return;
        }

        const maintenanceAtIso = dateTimeLocalToIso(maintenanceAtLocal);
        if (maintenanceAtLocal && !maintenanceAtIso) {
            setError('maintenanceAt must be a valid date/time, or empty to clear');
            return;
        }

        try {
            setIsSaving(true);
            const res = await apiClient.post<{ success: boolean; settings: RuntimeSettings }>('/admin/runtime-settings', {
                maxOngoingGames: parsed,
                maintenanceAt: maintenanceAtIso, // null clears maintenance
            });
            setSettings(res.settings);
            setMaxOngoingGames(String(res.settings.maxOngoingGames));
            setMaintenanceAtLocal(res.settings.maintenanceAt ? isoToDateTimeLocal(res.settings.maintenanceAt) : '');
            setInfo('Saved. New value is live immediately.');
        } catch (e) {
            setError((e as Error).message || 'Failed to save settings');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Box sx={styles.mainContainer}>
            <Typography sx={styles.title} onClick={() => router.push('/')}>
                {TITLE}
            </Typography>

            <Box sx={styles.content}>
                <Paper sx={styles.panel}>
                    <Typography variant="h5" sx={{ mb: 1 }}>
                        Server settings
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.85 }}>
                        Live runtime settings for this single server instance (SuperMod only).
                    </Typography>

                    {isUserLoading && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                            Loading user…
                        </Alert>
                    )}

                    {!isUserLoading && !user && (
                        <Alert severity="warning" sx={{ mt: 2 }}>
                            You must be signed in to access this page.
                        </Alert>
                    )}

                    {!isUserLoading && user && !isSuperMod && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            Forbidden: SuperMod role required.
                        </Alert>
                    )}

                    {error && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {error}
                        </Alert>
                    )}
                    {info && (
                        <Alert severity="success" sx={{ mt: 2 }}>
                            {info}
                        </Alert>
                    )}

                    {isSuperMod && (
                        <Box sx={styles.row}>
                            <TextField
                                label="Max ongoing games (-1 = unlimited)"
                                value={maxOngoingGames}
                                onChange={(e) => setMaxOngoingGames(e.target.value)}
                                size="small"
                                type="number"
                                inputProps={{ min: -1, max: 500, step: 1 }}
                                sx={{
                                    width: 220,
                                    '& .MuiInputBase-input': { color: 'white' },
                                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.25)' },
                                }}
                            />
                            <TextField
                                label="Maintenance at (local time)"
                                value={maintenanceAtLocal}
                                onChange={(e) => setMaintenanceAtLocal(e.target.value)}
                                size="small"
                                type="datetime-local"
                                sx={{
                                    width: 260,
                                    '& .MuiInputBase-input': { color: 'white' },
                                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.25)' },
                                }}
                                InputLabelProps={{ shrink: true }}
                            />
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving…' : 'Save'}
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={() => setMaintenanceAtLocal('')}
                                disabled={isSaving}
                                sx={{ borderColor: 'rgba(255,255,255,0.35)', color: 'white' }}
                            >
                                Clear maintenance
                            </Button>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Current max: {settings?.maxOngoingGames ?? '—'} | Maintenance: {settings?.maintenanceAt ? isoToDateTimeLocal(settings.maintenanceAt) : 'none'}
                            </Typography>
                        </Box>
                    )}
                </Paper>
            </Box>

            <Typography variant="body1" sx={styles.disclaimer}>
                {DISCLAIMER}
            </Typography>
        </Box>
    );
}


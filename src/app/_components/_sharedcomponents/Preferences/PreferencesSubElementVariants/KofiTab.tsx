'use client';

import * as React from 'react';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { getKofiLinkStatus, linkKofiEmail, KofiLinkStatus } from '@/app/_hooks/data/users';
import { KOFI_LINK } from '@/app/_utils/commonStrings';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { cn } from '@/lib/utils';

type LinkStatusMessage = {
    kind: 'success' | 'error';
    text: string;
};

function KofiTab() {
    const queryClient = useQueryClient();
    const [kofiEmail, setKofiEmail] = useState('');
    const [message, setMessage] = useState<LinkStatusMessage | null>(null);

    // Ko-fi link status is its own React Query resource so any mutation can
    // invalidate it and the UI (tier, active badge, linked email) refreshes
    // without the component holding its own stale state.
    const statusQuery = useQuery<KofiLinkStatus>({
        queryKey: USER_QUERY_KEYS.KOFI_LINK_STATUS,
        queryFn: getKofiLinkStatus,
        staleTime: 60 * 1000,
    });

    const status = statusQuery.data;
    const linkedEmail = status?.kofiEmail ?? null;

    // When the query resolves for the first time, pre-fill the input with the
    // currently linked email so the user knows what's there and can edit it.
    React.useEffect(() => {
        if (status?.kofiEmail && kofiEmail === '') {
            setKofiEmail(status.kofiEmail);
        }
        // Only when the server-side linked email arrives — not on every change
        // of `kofiEmail` (that would stomp the user's edits).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status?.kofiEmail]);

    const linkMutation = useMutation({
        mutationFn: (email: string) => linkKofiEmail(email),
        onSuccess: async (result) => {
            // Invalidate BOTH the link-status query (so tier / isActive update
            // in this tab) and the user-detail query (so the role badge in the
            // ControlHub reflects any upgrade from a pending pending-webhook apply).
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.KOFI_LINK_STATUS }),
                queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL }),
            ]);
            if (result.pendingApplied && result.role) {
                setMessage({ kind: 'success', text: `Ko-fi linked and role upgraded to ${result.role}!` });
            } else {
                setMessage({ kind: 'success', text: 'Ko-fi email linked successfully.' });
            }
        },
        onError: (err: unknown) => {
            const text = err instanceof Error
                ? err.message
                : 'Failed to link Ko-fi email. Please try again.';
            setMessage({ kind: 'error', text });
        },
    });

    const handleLinkKofi = () => {
        const trimmed = kofiEmail.trim();
        if (!trimmed) {
            return;
        }
        setMessage(null);
        linkMutation.mutate(trimmed);
    };

    const isLinking = linkMutation.isPending;
    const hasLinkedEmail = !!linkedEmail;
    const buttonLabel = isLinking
        ? 'Linking...'
        : hasLinkedEmail
            ? 'Update'
            : 'Link Email';

    return (
        <section className="mb-14">
            <h2 className="mb-2 text-lg font-semibold flex items-center gap-2">
                <img src="/kofi_icon.svg" alt="" className="w-5 h-5" />
                Ko-fi Account
            </h2>
            <hr className="mb-5 border-border" />

            <p className="text-sm text-muted-foreground max-w-[calc(20rem+130px)]">
                Support the project and unlock premium features by purchasing a tier on{' '}
                <a href={KOFI_LINK} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    Ko-fi
                </a>
                . Then link the email you used on Ko-fi below to activate your benefits.
            </p>

            {hasLinkedEmail && (
                <div className="mt-4 rounded-lg border border-border bg-muted/30 p-4 max-w-[calc(20rem+130px)]">
                    <p className="text-sm">
                        <span className="text-muted-foreground">Linked email:</span>{' '}
                        <span className="font-medium">{linkedEmail}</span>
                    </p>
                    {status?.tierName && (
                        <p className="text-sm mt-1">
                            <span className="text-muted-foreground">Tier:</span>{' '}
                            <span className="font-medium">{status.tierName}</span>
                            <span className="ml-2 text-xs text-muted-foreground">
                                ({status.isActive ? 'Active' : 'Inactive'})
                            </span>
                        </p>
                    )}
                    <p className="mt-3 text-xs text-muted-foreground">
                        To change your linked email, enter a new one below.
                    </p>
                </div>
            )}

            <div className="flex mt-4 gap-0.5">
                <AppInput
                    type="email"
                    placeholder="your-kofi-email@example.com"
                    value={kofiEmail}
                    onChange={(e) => setKofiEmail(e.target.value)}
                    className="rounded-r-none w-80 max-w-[20rem]"
                />
                <AppButton
                    disabled={isLinking || !kofiEmail.trim()}
                    onClick={handleLinkKofi}
                >
                    {buttonLabel}
                </AppButton>
            </div>
            {message && (
                <p className={cn('mt-2 text-sm', message.kind === 'success' ? 'text-green-600 dark:text-green-400' : 'text-destructive')}>
                    {message.text}
                </p>
            )}
        </section>
    );
}

export default KofiTab;

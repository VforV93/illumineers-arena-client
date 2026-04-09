'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { useUser } from '@/app/_contexts/User.context';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { getKofiLinkStatus, linkKofiEmail } from '@/app/_hooks/data/users';
import { KOFI_LINK } from '@/app/_utils/commonStrings';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { cn } from '@/lib/utils';

function KofiTab() {
    const { user } = useUser();
    const queryClient = useQueryClient();

    const [kofiEmail, setKofiEmail] = useState('');
    const [kofiLinked, setKofiLinked] = useState(false);
    const [kofiLinkedEmail, setKofiLinkedEmail] = useState<string | null>(null);
    const [kofiTier, setKofiTier] = useState<string | null>(null);
    const [kofiIsActive, setKofiIsActive] = useState(false);
    const [kofiLinking, setKofiLinking] = useState(false);
    const [kofiMessage, setKofiMessage] = useState<string | null>(null);
    const [kofiMessageType, setKofiMessageType] = useState<'success' | 'error' | null>(null);

    useEffect(() => {
        getKofiLinkStatus()
            .then((status) => {
                setKofiLinked(status.linked);
                setKofiLinkedEmail(status.kofiEmail);
                setKofiTier(status.tierName);
                setKofiIsActive(status.isActive);
                if (status.kofiEmail) setKofiEmail(status.kofiEmail);
            })
            .catch(() => {});
    }, []);

    const handleLinkKofi = async () => {
        if (!kofiEmail.trim()) return;
        setKofiLinking(true);
        setKofiMessage(null);
        try {
            const result = await linkKofiEmail(kofiEmail.trim());
            setKofiLinked(true);
            setKofiLinkedEmail(kofiEmail.trim().toLowerCase());
            if (result.pendingApplied) {
                setKofiMessage(`Ko-fi linked and role upgraded to ${result.role}!`);
                setKofiMessageType('success');
                await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
            } else {
                setKofiMessage('Ko-fi email linked successfully.');
                setKofiMessageType('success');
            }
        } catch (err) {
            setKofiMessage(err instanceof Error ? err.message : 'Failed to link Ko-fi email. Please try again.');
            setKofiMessageType('error');
        } finally {
            setKofiLinking(false);
        }
    };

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

            {kofiLinked && kofiLinkedEmail ? (
                <div className="mt-4 rounded-lg border border-border bg-muted/30 p-4 max-w-[calc(20rem+130px)]">
                    <p className="text-sm">
                        <span className="text-muted-foreground">Linked email:</span>{' '}
                        <span className="font-medium">{kofiLinkedEmail}</span>
                    </p>
                    {kofiTier && (
                        <p className="text-sm mt-1">
                            <span className="text-muted-foreground">Tier:</span>{' '}
                            <span className="font-medium">{kofiTier}</span>
                            <span className="ml-2 text-xs text-muted-foreground">
                                ({kofiIsActive ? 'Active' : 'Inactive'})
                            </span>
                        </p>
                    )}
                    <p className="mt-3 text-xs text-muted-foreground">
                        To change your linked email, enter a new one below.
                    </p>
                </div>
            ) : null}

            <div className="flex mt-4 gap-0.5">
                <AppInput
                    type="email"
                    placeholder="your-kofi-email@example.com"
                    value={kofiEmail}
                    onChange={(e) => setKofiEmail(e.target.value)}
                    className="rounded-r-none w-80 max-w-[20rem]"
                />
                <AppButton
                    disabled={kofiLinking || !kofiEmail.trim()}
                    onClick={handleLinkKofi}
                >
                    {kofiLinking ? 'Linking...' : (kofiLinked ? 'Update' : 'Link Email')}
                </AppButton>
            </div>
            {kofiMessage && (
                <p className={cn('mt-2 text-sm', kofiMessageType === 'success' ? 'text-green-600 dark:text-green-400' : 'text-destructive')}>
                    {kofiMessage}
                </p>
            )}
        </section>
    );
}

export default KofiTab;

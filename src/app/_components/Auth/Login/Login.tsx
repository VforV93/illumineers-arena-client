'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/app/_contexts/User.context';
import { useSearchParams } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const Login: React.FC = () => {
    const isDev = process.env.NODE_ENV === 'development';
    const { login, devLogin } = useUser();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl') || '/';
    const error = searchParams.get('error');
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    const buttonClass =
        'w-full h-12 rounded-lg text-lg font-semibold mb-4 min-h-[44px] touch-manipulation';

    return (
        <div className="flex flex-col gap-4">
            {error && (
                <div className="rounded-lg border border-destructive bg-destructive/80 px-4 py-3 text-sm space-y-1 shadow-md">
                    <p className="text-destructive-foreground font-semibold">
                        Login failed. This might be due to a timeout connecting to Discord.
                    </p>
                    <p className="text-destructive-foreground/90">
                        Please try again. If the problem persists, check your internet connection.
                    </p>
                </div>
            )}
            <div className="flex flex-col gap-3">
                <AppButton
                    className={`${buttonClass} bg-[#7289da] hover:bg-[#677bc4] text-white`}
                    onClick={() => {
                        setIsLoggingIn(true);
                        login('discord', callbackUrl);
                    }}
                    disabled={isLoggingIn}
                >
                    {isLoggingIn ? (
                        <span className="inline-flex items-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Logging in...
                        </span>
                    ) : (
                        'Login with Discord'
                    )}
                </AppButton>
                {isDev && (
                    <>
                        <AppButton
                            variant="secondary"
                            className={buttonClass}
                            onClick={() => {
                                setIsLoggingIn(true);
                                devLogin('Order66', callbackUrl);
                            }}
                            disabled={isLoggingIn}
                        >
                            {isLoggingIn ? (
                                <span className="inline-flex items-center gap-2">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Logging in...
                                </span>
                            ) : (
                                'Login as Order66'
                            )}
                        </AppButton>
                        <AppButton
                            variant="secondary"
                            className={buttonClass}
                            onClick={() => {
                                setIsLoggingIn(true);
                                devLogin('ThisIsTheWay', callbackUrl);
                            }}
                            disabled={isLoggingIn}
                        >
                            {isLoggingIn ? (
                                <span className="inline-flex items-center gap-2">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Logging in...
                                </span>
                            ) : (
                                'Login as ThisIsTheWay'
                            )}
                        </AppButton>
                    </>
                )}
            </div>
        </div>
    );
};

export default Login;

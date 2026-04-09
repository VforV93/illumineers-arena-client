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
                        Login failed. Please try again.
                    </p>
                    <p className="text-destructive-foreground/90">
                        If the problem persists, check your internet connection.
                    </p>
                </div>
            )}
            <div className="flex flex-col gap-3">
                <AppButton
                    className={`${buttonClass} bg-[#5865F2] hover:bg-[#4752C4] text-white`}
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
                <div className="flex items-center gap-3 my-1">
                    <div className="flex-1 border-t border-muted-foreground/30" />
                    <span className="text-sm text-muted-foreground">or</span>
                    <div className="flex-1 border-t border-muted-foreground/30" />
                </div>
                <AppButton
                    className={`${buttonClass} bg-white hover:bg-gray-100 text-gray-700 border border-gray-300`}
                    onClick={() => {
                        setIsLoggingIn(true);
                        login('google', callbackUrl);
                    }}
                    disabled={isLoggingIn}
                >
                    {isLoggingIn ? (
                        <span className="inline-flex items-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Logging in...
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-2">
                            <svg className="h-5 w-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Login with Google
                        </span>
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

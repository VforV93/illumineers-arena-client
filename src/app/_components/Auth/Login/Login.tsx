'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/app/_contexts/User.context';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/app/_components/ui/AppCard';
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
        <div className="flex flex-col items-center">
            <Card className="w-[90vw] sm:w-[70vw] md:w-[60vw] lg:w-[30vw] p-10 rounded-3xl bg-primary/20 backdrop-blur-sm mb-8 border-border">
                <CardContent className="p-0">
                    <h2 className="font-extrabold text-2xl text-foreground mb-2">Login</h2>
                    {error && (
                        <div className="mb-4 p-4 bg-destructive/10 rounded-lg border border-destructive/30">
                            <p className="text-destructive text-sm mb-1">
                                Login failed. This might be due to a timeout connecting to Discord.
                            </p>
                            <p className="text-foreground text-sm">
                                Please try again. If the problem persists, check your internet connection.
                            </p>
                        </div>
                    )}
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
                </CardContent>
            </Card>
        </div>
    );
};

export default Login;

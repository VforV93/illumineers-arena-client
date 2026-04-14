'use client';

import { PopupProvider } from '@/app/_contexts/Popup.context';
import { UserProvider } from '@/app/_contexts/User.context';
import { QueueProvider } from '@/app/_contexts/Queue.context';
import { SessionProvider } from 'next-auth/react';
import { QueryProvider } from './QueryProvider';

interface IClientProvidersProps {
    children: React.ReactNode;
}

const ClientProviders: React.FC<IClientProvidersProps> = ({ children }) => {
    return (
        <SessionProvider>
            <QueryProvider>
                <UserProvider>
                    <PopupProvider>
                        <QueueProvider>
                            {children}
                        </QueueProvider>
                    </PopupProvider>
                </UserProvider>
            </QueryProvider>
        </SessionProvider>
    );
};

export default ClientProviders;

'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/app/_hooks/queries/queryClient';

interface IQueryProviderProps {
    children: React.ReactNode;
}

export const QueryProvider: React.FC<IQueryProviderProps> = ({ children }) => {
    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
};



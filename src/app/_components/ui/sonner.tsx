'use client';

import type { ComponentProps } from 'react';
import { Toaster as Sonner } from 'sonner';

type ToasterProps = ComponentProps<typeof Sonner>;

export function Toaster({ ...props }: ToasterProps) {
    return (
        <Sonner
            className="toaster group"
            position="top-center"
            closeButton
            theme="dark"
            {...props}
        />
    );
}

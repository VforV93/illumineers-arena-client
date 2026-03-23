'use client';

import React, { forwardRef } from 'react';
import Link, { type LinkProps } from 'next/link';
import { cn } from '@/lib/utils';

export type NextLinkProps = LinkProps & {
    className?: string;
    children: React.ReactNode;
};

/**
 * Next.js Link without MUI. Use for nav links and any client-side navigation
 * that should be styled with Tailwind. Forwards ref for use with Radix asChild.
 */
const NextLinkComponent = forwardRef<HTMLAnchorElement, NextLinkProps>(
    ({ href, className, children, prefetch = false, ...props }, ref) => (
        <Link
            ref={ref}
            href={href}
            className={cn(className)}
            prefetch={prefetch}
            {...props}
        >
            {children}
        </Link>
    )
);

NextLinkComponent.displayName = 'NextLink';

export default NextLinkComponent;

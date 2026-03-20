import React, { forwardRef } from 'react';
import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import MuiLink, { LinkProps as MuiLinkProps } from '@mui/material/Link';

type CombinedLinkProps = NextLinkProps & MuiLinkProps;

/**
 * A combined Next.js and Material-UI Link component.
 * Renders a single <a> element by using MUI's Link with Next.js Link as the component,
 * avoiding nested anchors which are not allowed in React/Next.js.
 */
const NextLinkMui = forwardRef<HTMLAnchorElement, CombinedLinkProps>(
    ({ href, prefetch = false, ...props }, ref) => (
        <MuiLink
            component={NextLink}
            href={href}
            ref={ref}
            prefetch={prefetch}
            {...props}
        />
    ));

NextLinkMui.displayName = 'NextLinkMui';

export default NextLinkMui;

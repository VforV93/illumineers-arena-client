import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Protect all pages by default; allow only auth and static assets without a session
export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Public paths that should NOT require authentication
    const isPublicPath =
        pathname.startsWith('/auth') ||
        pathname.startsWith('/News') ||
        pathname.startsWith('/api/auth') ||
        pathname.startsWith('/api/health') ||
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon') ||
        pathname.startsWith('/images') ||
        pathname.startsWith('/lorcana') ||
        pathname.startsWith('/fonts') ||
        pathname === '/favicon.ico' ||
        pathname === '/apple-icon.png' ||
        pathname === '/site.webmanifest' ||
        pathname === '/android-chrome-192x192.png' ||
        pathname === '/android-chrome-512x512.png' ||
        pathname === '/robots.txt' ||
        pathname === '/sitemap.xml';

    if (isPublicPath) {
        return NextResponse.next();
    }

    // Retrieve JWT from NextAuth (uses the same NEXTAUTH_SECRET as in your auth route)
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token) {
        const signInUrl = req.nextUrl.clone();
        signInUrl.pathname = '/auth';
        // Preserve only the original destination, not existing callbackUrl chains
        // Use only the pathname + search, not the full URL
        const originalPath = req.nextUrl.pathname + req.nextUrl.search;
        signInUrl.searchParams.set('callbackUrl', originalPath);
        
        // Debug logging
        console.log('Middleware redirect:', {
            originalPath: req.nextUrl.pathname,
            originalSearch: req.nextUrl.search,
            callbackUrl: originalPath,
            redirectUrl: signInUrl.toString()
        });
        
        return NextResponse.redirect(signInUrl);
    }

    return NextResponse.next();
}

// Apply middleware to all routes except common static asset folders
export const config = {
    // Exclude static assets and auth endpoints from middleware
    matcher: [
        '/((?!_next|favicon.ico|apple-icon.png|site.webmanifest|android-chrome-192x192.png|android-chrome-512x512.png|robots.txt|sitemap.xml|images|fonts|lorcana|api/auth|api/health).*)',
    ],
};



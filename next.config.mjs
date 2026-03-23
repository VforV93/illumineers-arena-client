import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Hostnames (comma-separated) allowed to load dev-only assets and HMR when not using localhost, e.g. LAN IP for phone/tablet testing. */
const allowedDevOrigins =
    process.env.ALLOWED_DEV_ORIGINS?.split(',')
        .map((s) => s.trim())
        .filter(Boolean) ?? [];

/** @type {import('next').NextConfig} */
const nextConfig = {
    devIndicators: false,
    ...(allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
    // Enable standalone only in Docker builds to avoid macOS EPERM issues
    ...(process.env.ENABLE_STANDALONE === 'true' && { output: 'standalone' }),
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'illumineers-arena-cards.ams3.digitaloceanspaces.com',
                pathname: '/**',
            },
        ],
    },
    experimental: {
        // Force module resolution to work in Docker
        forceSwcTransforms: true,
    },
    webpack: (config, { isServer }) => {
        // Ensure proper module resolution in Docker
        config.resolve.symlinks = false;
        
        // Add explicit path aliases for Docker environment
        config.resolve.alias = {
            ...config.resolve.alias,
            '@': path.resolve(__dirname, 'src'),
        };
        
        return config;
    },
};

export default nextConfig;


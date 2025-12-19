import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
    devIndicators: false,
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


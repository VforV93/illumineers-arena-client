import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    images: {
        domains: ['illumineers-arena-cards.ams3.digitaloceanspaces.com'],
        // remotePatterns: [
        //     {
        //         protocol: 'https',
        //         hostname: '*.digitaloceanspaces.com',
        //         pathname: '/**',
        //     },
        //     {
        //         protocol: 'https',
        //         hostname: 'illumineers-arena-cards.ams3.digitaloceanspaces.com',
        //         pathname: '/**',
        //     },
        // ],
    },
    eslint: {
        // TODO: re-enable linting if we can get vscode to do auto-fixes like with the BE repo setup
        ignoreDuringBuilds: true,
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


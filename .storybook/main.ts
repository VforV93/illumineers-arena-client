import type { StorybookConfig } from '@storybook/nextjs-vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "../public"
  ],
  viteFinal: async (config) => {
    const resolve = config.resolve ?? {};
    const alias =
      typeof resolve.alias === 'object' && !Array.isArray(resolve.alias)
        ? { ...resolve.alias, '@': path.resolve(__dirname, '../src') }
        : { '@': path.resolve(__dirname, '../src') };
    config.resolve = { ...resolve, alias };
    return config;
  },
};
export default config;
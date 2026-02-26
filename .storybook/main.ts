import type { StorybookConfig } from '@storybook/nextjs';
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
    "@storybook/addon-docs",
    "@storybook/addon-postcss"
  ],
  "framework": "@storybook/nextjs",
  "staticDirs": [
    "../public"
  ],
  webpackFinal: async (config) => {
    const resolve = config.resolve ?? {};
    const alias = typeof resolve.alias === 'object' && !Array.isArray(resolve.alias)
      ? { ...resolve.alias, '@': path.resolve(__dirname, '../src') }
      : { '@': path.resolve(__dirname, '../src') };
    config.resolve = { ...resolve, alias };
    return config;
  },
};
export default config;
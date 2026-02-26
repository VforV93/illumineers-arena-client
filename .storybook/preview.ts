import type { Preview } from '@storybook/nextjs';
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Storybook mock
const { createNavigation } = require('@storybook/nextjs/navigation.mock');
import React, { useEffect } from 'react';
import '../src/app/globals.css';
import './preview.css';

function ThemeSync({
  theme,
  children,
}: {
  theme: string;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    const el = document.documentElement;
    if (theme === 'dark') el.classList.add('dark');
    else el.classList.remove('dark');
    return () => el.classList.remove('dark');
  }, [theme]);
  return React.createElement(
    'div',
    { className: theme === 'dark' ? 'dark' : '', style: { minHeight: '100vh' } },
    children
  );
}

const preview: Preview = {
  loaders: [
    async ({ parameters }) => {
      const nextjs = parameters.nextjs as { appDirectory?: boolean; router?: Record<string, unknown> } | undefined;
      if (nextjs?.appDirectory) {
        const { createNavigation } = await import('@storybook/nextjs/navigation.mock');
        createNavigation(nextjs?.router ?? {});
      }
    },
  ],
  globalTypes: {
    theme: {
      name: 'Tema',
      description: 'Tema chiaro o scuro',
      defaultValue: 'dark',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Chiaro', icon: 'sun' },
          { value: 'dark', title: 'Scuro', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals?.theme ?? 'dark';
      return React.createElement(ThemeSync, { theme }, React.createElement(Story));
    },
  ],
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'dark',
      values: [
        { name: 'dark', value: '#0f172a' },
        { name: 'light', value: '#ffffff' },
      ],
    },
  },
};

export default preview;
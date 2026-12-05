import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: [
    '../src/docs/*.mdx',
    '../src/components/**/*.mdx',
    '../src/components/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  staticDirs: [{ from: './public', to: '/' }],
  addons: [
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    '@storybook/addon-mcp',
  ],
  framework: '@storybook/react-vite',
  docs: {
    // Латинское имя: id docs-страниц остаётся стабильным (components-button--overview)
    defaultName: 'Overview',
  },
  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      propFilter: (prop) =>
        prop.parent ? !/node_modules\/@types\/react\//.test(prop.parent.fileName) : true,
    },
  },
  viteFinal: (config) => {
    // Для GitHub Pages путь задаётся через STORYBOOK_BASE (например, /clover-view/).
    // './' по умолчанию — работает и локально, и в поддиректории Pages.
    config.base = process.env.STORYBOOK_BASE ?? './';
    return config;
  },
};
export default config;

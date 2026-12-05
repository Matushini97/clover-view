import type { Preview } from '@storybook/react-vite';
import { docsTheme } from './theme';
import './storybook.css';

const preview: Preview = {
  parameters: {
    docs: {
      theme: docsTheme,
    },
    options: {
      storySort: {
        order: ['Введение', 'Components', 'Основы', '*'],
      },
      showPanel: true,
      panelPosition: 'bottom',
    },
    controls: {
      expanded: true,
      sort: 'requiredFirst',
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
      exclude: ['key', 'ref', 'className'],
    },
    backgrounds: {
      options: {
        surface: { name: 'surface', value: '#f5f7fb' },
        white: { name: 'white', value: '#ffffff' },
        ink: { name: 'ink', value: '#0b1220' },
      },
    },
    viewport: {
      options: {
        compact: { name: 'Компакт (375)', styles: { width: '375px', height: '720px' } },
        tablet: { name: 'Планшет (768)', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Десктоп (1280)', styles: { width: '1280px', height: '800px' } },
      },
    },
    layout: 'padded',
    a11y: {
      // 'todo' - показывать нарушения в UI, 'error' - падать в CI, 'off' - отключить
      test: 'todo',
    },
  },

  initialGlobals: {
    viewport: { value: 'desktop' },
  },
};

export default preview;

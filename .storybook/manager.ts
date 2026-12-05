import { addons } from 'storybook/manager-api';
import { managerTheme } from './theme';

addons.setConfig({
  theme: managerTheme,
  sidebar: {
    showRoots: true,
    collapsedRoots: ['Основы'],
  },
  toolbar: {
    title: { hidden: false },
    zoom: { hidden: false },
    eject: { hidden: true },
    copy: { hidden: true },
    fullscreen: { hidden: false },
  },
});

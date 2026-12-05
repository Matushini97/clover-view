import { addons, types } from 'storybook/manager-api';
import { createElement } from 'react';
import { managerTheme } from './theme';
import pkg from '../package.json';

/**
 * Бейдж версии в тулбаре.
 * Версия берётся из package.json — при релизе меняется вместе с пакетом.
 */
const VERSION = (pkg as { version: string }).version;
const IS_PRERELEASE = VERSION.includes('-');

const VERSION_TOOLBAR_ID = 'clover-view-version';

addons.register('clover-view/version', () => {
  addons.add(VERSION_TOOLBAR_ID, {
    type: types.TOOLEXTRA,
    title: IS_PRERELEASE ? `prerelease ${VERSION}` : `v${VERSION}`,
    match: ({ tabId }) => !tabId,
    render: () =>
      createElement(
        'a',
        {
          href: 'https://www.npmjs.com/package/@matushini/clover-view-ui',
          target: '_blank',
          rel: 'noreferrer',
          title: `@matushini/clover-view-ui ${VERSION}`,
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            height: '26px',
            marginRight: '8px',
            padding: '0 10px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            color: IS_PRERELEASE ? '#0b1220' : '#a7f3d0',
            background: IS_PRERELEASE
              ? 'linear-gradient(135deg, #fbbf24, #f59e0b)'
              : 'rgba(52, 211, 153, 0.14)',
            border: IS_PRERELEASE ? 'none' : '1px solid rgba(52, 211, 153, 0.35)',
          },
        },
        createElement('span', {
          'aria-hidden': 'true',
          style: {
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: IS_PRERELEASE ? '#0b1220' : '#34d399',
          },
        }),
        IS_PRERELEASE ? `beta ${VERSION}` : `v${VERSION}`,
      ),
  });
});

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

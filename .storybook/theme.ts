import { create } from 'storybook/theming';

/**
 * Фирменная палитра библиотеки.
 * Вынесена отдельно: используется и в manager-теме, и в docs, и в CSS.
 */
export const brand = {
  ink: '#0b1220',
  inkSoft: '#111c33',
  line: '#1e293b',
  text: '#e2e8f0',
  textMuted: '#94a3b8',
  accent: '#34d399',
  accentSoft: '#a7f3d0',
  accentDark: '#059669',
  info: '#38bdf8',
  infoDark: '#0284c7',
  canvas: '#ffffff',
  canvasMuted: '#f5f7fb',
} as const;

const fontBase =
  '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const fontCode = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/** Тема UI-оболочки Storybook (сайдбар, тулбар, панели). */
export const managerTheme = create({
  base: 'dark',

  brandTitle: 'clover view UI',
  brandUrl: 'https://matushini97.github.io/clover-view/',
  brandTarget: '_blank',
  brandImage: './logo.svg',

  fontBase,
  fontCode,

  colorPrimary: brand.accent,
  colorSecondary: brand.info,

  appBg: brand.ink,
  appContentBg: brand.ink,
  // Канвас превью остаётся светлым — истории рендерятся как в проде.
  appPreviewBg: brand.canvas,
  appBorderColor: brand.line,
  appBorderRadius: 10,

  barBg: brand.ink,
  barTextColor: brand.textMuted,
  barSelectedColor: brand.accent,
  barHoverColor: brand.text,

  inputBg: brand.inkSoft,
  inputBorder: brand.line,
  inputTextColor: brand.text,
  inputBorderRadius: 8,

  textColor: brand.text,
  textInverseColor: brand.ink,
  textMutedColor: brand.textMuted,

  buttonBg: brand.inkSoft,
  buttonBorder: brand.line,
  booleanBg: brand.inkSoft,
  booleanSelectedBg: brand.accentDark,

  tagBg: brand.inkSoft,
  tagColor: brand.accentSoft,

  codeBg: brand.inkSoft,
  codeColor: brand.accentSoft,
});

/** Тема страниц документации (autodocs/MDX) — светлая, «бумажная». */
export const docsTheme = create({
  base: 'light',

  brandTitle: 'clover view UI',
  brandUrl: 'https://matushini97.github.io/clover-view/',
  brandTarget: '_blank',
  brandImage: './logo.svg',

  fontBase,
  fontCode,

  colorPrimary: brand.accentDark,
  colorSecondary: brand.infoDark,

  appBg: brand.canvasMuted,
  appContentBg: brand.canvas,
  appBorderColor: '#e6eaf2',
  appBorderRadius: 10,

  barBg: brand.canvas,
  barTextColor: '#64748b',
  barSelectedColor: brand.accentDark,

  inputBg: brand.canvas,
  inputBorder: '#d7dde9',
  inputTextColor: '#0f172a',
  inputBorderRadius: 8,

  textColor: '#0f172a',
  textInverseColor: brand.canvas,
  textMutedColor: '#64748b',

  buttonBg: brand.canvas,
  buttonBorder: '#d7dde9',
  booleanBg: '#eef2f8',
  booleanSelectedBg: brand.accentDark,

  tagBg: '#eef2f8',
  tagColor: brand.ink,

  codeBg: '#f4f7fc',
  codeColor: '#0f172a',
});

# Архитектура проекта

## Обзор

`@matushini/clover-view-ui` — библиотека React-компонентов на TypeScript. Сборка — Rollup (ESM + декларации типов), стили — CSS Modules, документация — Storybook, тесты — Vitest (юнит) и Playwright (скриншотные).

```
clover-view-ui/
├── src/
│   ├── index.ts                  # публичный API: только экспорты компонентов и типов
│   ├── css-modules.d.ts          # типы для *.module.css
│   └── components/
│       ├── Button/
│       │   ├── Button.tsx
│       │   ├── Button.module.css
│       │   ├── Button.stories.tsx
│       │   ├── Button.test.tsx
│       │   └── index.ts          # реэкспорт компонента и его типов
│       ├── Input/
│       └── Checkbox/
├── .storybook/                   # конфигурация Storybook (react-vite, autodocs, a11y)
├── tests/visual/                 # Playwright: сценарные скриншот-тесты
│   ├── visual.spec.ts
│   ├── stabilize.css
│   └── __screenshots__/          # эталоны (снимаются на ubuntu)
├── docs/                         # cicd-theory.md, release-process.md, architecture.md
├── .changeset/                   # changesets + конфигурация релизов
├── .github/workflows/            # ci.yml, beta-release.yml, release.yml, deploy-storybook.yml, update-visual-snapshots.yml
├── rollup.config.js              # ESM-сборка + .d.ts + извлечение CSS
├── vitest.config.ts              # проекты: unit (jsdom) и storybook (browser)
├── playwright.config.ts          # visual-тесты против Storybook
└── package.json                  # exports, publishConfig, скрипты
```

## Слои

### Публичный API

`src/index.ts` — единственная точка входа. Внутренние файлы (`*.module.css`, тесты, stories) в публичный API не попадают: `files: ["dist"]` публикует только собранные артефакты.

```ts
export { Button } from './components/Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/Button';
```

Каждый компонент имеет свою папку `index.ts` для реэкспорта — при добавлении компонента достаточно добавить строку в `src/index.ts`.

### Компоненты

- **Типизация props** через расширение нативных интерфейсов (`ButtonHTMLAttributes`, `InputHTMLAttributes`) с `Omit` для конфликтующих props.
- **`forwardRef`** — проброс рефа на нативный DOM-элемент (нужно формам и внешним библиотекам).
- **Доступность**: нативные элементы, ARIA только по необходимости (`aria-busy`, `aria-invalid`, `aria-describedby`, `aria-checked="mixed"`), `useId` для связи label/input.
- **Стили** — CSS Modules, без inline-стилей и глобальных классов. Имена классов хешируются, извлекаются в единый `dist/index.css`.

### Сборка (Rollup)

Два прохода:

1. `src/index.ts` → `dist/index.js` (ESM, sourcemap) через `esbuild` + `postcss` (извлечение CSS);
2. `src/index.ts` → `dist/index.d.ts` через `rollup-plugin-dts` (все декларации в один файл).

`react` и `react-dom` — external и `peerDependencies`, в бандл не попадают.

### Пакет

```json
"type": "module",
"exports": {
  ".":            { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
  "./styles.css": "./dist/index.css",
  "./package.json": "./package.json"
},
"publishConfig": { "access": "public", "registry": "https://registry.npmjs.org/" }
```

## Пайплайн

```
PR → ci.yml (install → lint/typecheck/unit/build/visual) → merge в main
                                                              │
                     ┌────────────────────────────────────────┼────────────────────────┐
                     ▼                                        ▼                        ▼
        release.yml (Release PR → publish latest)   deploy-storybook.yml      beta-release.yml
                                                    (GitHub Pages)            (push в next → publish beta)
```

Подробности — в [release-process.md](release-process.md) и [cicd-theory.md](cicd-theory.md).

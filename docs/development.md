# Как разрабатывать

Практические рецепты: локальный запуск, добавление компонента, тесты, changeset.

## Локальный запуск

```bash
npm ci                # установка зависимостей по lock-файлу (ставит и git-хуки)
npm run storybook     # Storybook: http://localhost:6006
```

## Основные команды

| Команда                           | Что делает                                            |
| --------------------------------- | ----------------------------------------------------- |
| `npm run build`                   | сборка библиотеки в `dist/` (ESM + `.d.ts` + CSS)     |
| `npm run typecheck`               | `tsc --noEmit`                                        |
| `npm run lint` / `lint:fix`       | ESLint по всему проекту                               |
| `npm run format` / `format:check` | Prettier                                              |
| `npm run test`                    | все Vitest-проекты (unit + storybook)                 |
| `npm test -- --project=unit`      | только unit-тесты (быстро, используется в pre-commit) |
| `npm run test:coverage`           | unit-тесты с покрытием (`coverage/`)                  |
| `npm run test:visual`             | скриншотные тесты Playwright против Storybook         |
| `npm run build-storybook`         | статическая сборка Storybook в `storybook-static/`    |
| `npm run changeset`               | добавить changeset                                    |
| `npm run version-packages`        | применить changesets (версии + CHANGELOG)             |

## Pre-commit

Husky + lint-staged:

- `eslint --fix` и `prettier --write` для staged `*.{ts,tsx}`;
- `prettier --write` для `*.{js,json,md,yml,css}`;
- прогон unit-тестов (`vitest run --project=unit`).

Если хук мешает — `git commit --no-verify`, но CI всё равно проверит.

## Добавление компонента

Порядок на примере `Badge`:

1. Создайте папку `src/components/Badge/`:

```
Badge.tsx
Badge.module.css
Badge.stories.tsx
Badge.test.tsx
index.ts
```

2. **Компонент** — расширяйте нативный интерфейс props, не изобретайте свои атрибуты:

```tsx
import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeTone = 'neutral' | 'success' | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Визуальный тон */
  tone?: BadgeTone;
  children?: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={[styles.badge, styles[tone], className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </span>
  );
});
```

3. **Стили** — только CSS Modules с классами из дизайн-токенов проекта:

```css
/* Badge.module.css */
.badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 12px;
}

.neutral {
  background-color: #f3f4f6;
  color: #111827;
}

.success {
  background-color: #dcfce7;
  color: #166534;
}

.danger {
  background-color: #fee2e2;
  color: #991b1b;
}
```

4. **Реэкспорт** в `src/components/Badge/index.ts`:

```ts
export { Badge } from './Badge';
export type { BadgeProps, BadgeTone } from './Badge';
```

5. **Публичный API** — добавьте строки в `src/index.ts`.

6. **Story** (с `tags: ['autodocs']` для автодокументации):

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Новый' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Success: Story = { args: { tone: 'success' } };
```

7. **Тест** — проверяйте поведение, а не реализацию:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('рендерит children', () => {
    render(<Badge>Новый</Badge>);
    expect(screen.getByText('Новый')).toBeInTheDocument();
  });

  it('пробрасывает className', () => {
    render(<Badge className="custom">x</Badge>);
    expect(screen.getByText('x')).toHaveClass('custom');
  });
});
```

8. **Changeset** (публичный API изменился → минимум `minor`):

```bash
npm run changeset   # выбрать minor, описать «Добавлен компонент Badge»
```

9. **Проверки перед PR**:

```bash
npm run typecheck && npm run lint && npm run format:check
npm test -- --project=unit
npm run build
```

10. **Визуальный эталон** (если компонент критичен): добавьте story id в `tests/visual/visual.spec.ts` и переснимите эталоны через workflow **Update visual snapshots** (или локально на Linux).

## Написание unit-тестов

- Библиотека — Vitest + Testing Library + jsdom.
- Запросы — по доступности: `getByRole`, `getByLabelText`, `getByText`; избегайте `container.querySelector`.
- Пользовательские события — только `userEvent` (`userEvent.setup()`), не `fireEvent`.
- Проверяйте поведение и доступность (`toBeDisabled`, `toHaveAttribute('aria-invalid','true')`), а не имена классов.
- Cleanup настроен в `vitest.setup.ts` (`afterEach(cleanup)`).
- Тест-файлы кладите рядом с компонентом: `Component.test.tsx`.

## Написание визуальных тестов

- Источник страниц — запущенный Storybook (`iframe.html?id=<story-id>&viewMode=story`), конфигурация в `playwright.config.ts`.
- Единое окружение сравнения: viewport 800×600, DPR 1, light-схема, `reducedMotion: reduce`, `animations: disabled`, ожидание `document.fonts.ready`, стабилизирующий CSS (`tests/visual/stabilize.css`).
- `maxDiffPixels: 0` — допуски не используются.
- Эталоны хранятся в репозитории: `tests/visual/__screenshots__/`.
- **Локально на macOS** эталоны (снятые на ubuntu) могут расходиться на 0.01% из-за сглаживания шрифтов — это ожидаемо. Источник истины — CI на ubuntu.
- Обновление эталонов — **только осознанно**: Actions → **Update visual snapshots** (переснимет на ubuntu и закоммитит). Автоматически в CI эталоны не обновляются.

## Добавление changeset

```bash
npm run changeset
```

| Уровень | Когда                                               |
| ------- | --------------------------------------------------- |
| `patch` | исправление бага, не меняет публичный API           |
| `minor` | новый компонент/prop с дефолтом, обратно совместимо |
| `major` | удаление/переименование props, изменение поведения  |

Файл из `.changeset/` коммитится вместе с кодом.

## Публикация документации

Storybook деплоится автоматически при merge в `main`: https://matushini97.github.io/clover-view/

## Кастомизация Storybook

Оформление вынесено в отдельные файлы — правьте их, не трогая истории компонентов:

| Файл                         | Что менять                                                           |
| ---------------------------- | -------------------------------------------------------------------- |
| `.storybook/theme.ts`        | палитра (`brand`), тема UI (`managerTheme`), тема docs (`docsTheme`) |
| `.storybook/manager.ts`      | корневые группы сайдбара, видимость кнопок тулбара                   |
| `.storybook/public/logo.svg` | логотип в шапке                                                      |
| `.storybook/storybook.css`   | типографика и таблицы документации                                   |
| `.storybook/preview.tsx`     | `storySort`, viewport'ы, backgrounds, controls, a11y                 |
| `.storybook/main.ts`         | список addon'ов, `staticDirs`, `reactDocgen`                         |

### Добавить страницу документации

Создайте `src/docs/MyPage.mdx`:

```mdx
import { Meta } from '@storybook/addon-docs/blocks';

<Meta title="Основы/Моя страница" />

# Моя страница
```

`main.ts` подхватывает `src/docs/*.mdx` автоматически. Для акцентированного блока — `Callout`:

```mdx
import { Callout } from '../../.storybook/blocks/Callout';

<Callout variant="tip" title="Подсказка">
  Короткий текст.
</Callout>
```

### Переименовать docs-страницу компонента

`docs.defaultName` в `.storybook/main.ts` задаёт имя вкладки документации (`Overview`). ID страницы при этом остаётся `components-<name>--overview`.

### Бейдж версии в тулбаре

Версия берётся из `package.json` в момент сборки manager-бандла:

```ts
// .storybook/manager.tsx
import pkg from '../package.json';
const VERSION = pkg.version;
const IS_PRERELEASE = VERSION.includes('-');

addons.add('clover-view-version', {
  type: types.TOOLEXTRA, // в Storybook 10 — TOOLEXTRA, не TOOL_EXTRA
  title: IS_PRERELEASE ? `prerelease ${VERSION}` : `v${VERSION}`,
  render: () => createElement('a', { href: 'https://www.npmjs.com/package/...' } /* ... */),
});
```

Два подводных камня, на которые легко наступить:

1. **`types.TOOL_EXTRA` не существует** в Storybook 10 — аддон молча регистрируется под `undefined` и ничего не рендерит. Используйте `types.TOOLEXTRA`.
2. **JSX в `manager.tsx` компилируется в глобальный `React`**, которого в manager-бандле нет. Импортируйте `createElement` из `react` и вызывайте его явно — иначе бейдж не появится без единой ошибки в консоли.

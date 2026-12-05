# @matushini/clover-view-ui

Библиотека React-компонентов с TypeScript, CSS Modules и готовой документацией в Storybook.

## Установка

```bash
npm install @matushini/clover-view-ui
```

Требования: React 19 (peer-зависимость).

### Каналы версий

| Команда                                      | Канал    | Когда использовать                     |
| -------------------------------------------- | -------- | -------------------------------------- |
| `npm install @matushini/clover-view-ui`      | `latest` | стабильные версии для продакшена       |
| `npm install @matushini/clover-view-ui@beta` | `beta`   | предварительные версии из ветки `next` |

Beta-версии имеют суффикс (`0.1.0-beta.1`) и могут содержать несовместимые изменения API.

## Быстрый старт

```tsx
import { Button, Input, Checkbox } from '@matushini/clover-view-ui';
import '@matushini/clover-view-ui/styles.css';

export function Example() {
  return (
    <form>
      <Input label="Email" type="email" placeholder="user@example.com" required />
      <Checkbox label="Согласен с условиями" />
      <Button variant="primary" type="submit">
        Отправить
      </Button>
    </form>
  );
}
```

> Стили компонентов подключаются один раз на приложение: `import '@matushini/clover-view-ui/styles.css'`.

## Компоненты

### Button

Кнопка действий. Нативный `<button>`, работает с клавиатуры (Tab, Enter, Space).

| Prop       | Тип                                               | По умолчанию | Описание                              |
| ---------- | ------------------------------------------------- | ------------ | ------------------------------------- |
| `variant`  | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'`  | Визуальный вариант                    |
| `size`     | `'sm' \| 'md' \| 'lg'`                            | `'md'`       | Размер                                |
| `loading`  | `boolean`                                         | `false`      | Спиннер, блокирует клики, `aria-busy` |
| `disabled` | `boolean`                                         | `false`      | Отключена                             |
| остальные  | `ButtonHTMLAttributes`                            | —            | Прокидываются в `<button>`            |

```tsx
<Button variant="danger" size="sm" onClick={handleDelete}>
  Удалить
</Button>

<Button loading>Сохранение…</Button>
```

### Input

Текстовое поле. Поддерживает controlled (`value` + `onChange`) и uncontrolled (`defaultValue`) сценарии.

| Prop       | Тип                   | По умолчанию | Описание                                      |
| ---------- | --------------------- | ------------ | --------------------------------------------- |
| `label`    | `string`              | —            | Label над полем (связан через `htmlFor`)      |
| `error`    | `string`              | —            | Текст ошибки; `aria-invalid` + `role="alert"` |
| `hint`     | `string`              | —            | Подсказка под полем (скрывается при error)    |
| `required` | `boolean`             | `false`      | Обязательное поле                             |
| остальные  | `InputHTMLAttributes` | —            | Прокидываются в `<input>`                     |

```tsx
// controlled
const [email, setEmail] = useState('');
<Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

// error
<Input label="Пароль" type="password" error="Минимум 8 символов" />
```

### Checkbox

Чекбокс на нативном `<input type="checkbox">`.

| Prop                         | Тип                   | По умолчанию | Описание                                         |
| ---------------------------- | --------------------- | ------------ | ------------------------------------------------ |
| `label`                      | `ReactNode`           | —            | Текст рядом (связан через `htmlFor`)             |
| `indeterminate`              | `boolean`             | `false`      | Промежуточное состояние (`aria-checked="mixed"`) |
| `checked` / `defaultChecked` | `boolean`             | —            | Controlled / uncontrolled                        |
| `disabled`                   | `boolean`             | `false`      | Отключен                                         |
| остальные                    | `InputHTMLAttributes` | —            | Прокидываются в `<input>`                        |

```tsx
<Checkbox label="Уведомления" checked={on} onChange={(e) => setOn(e.target.checked)} />
<Checkbox label="Частично" indeterminate />
```

## Доступность

- семантические нативные элементы (`button`, `input`, `label`) — фокус и клавиатура из коробки;
- ARIA добавляется только там, где это нужно (`aria-busy`, `aria-invalid`, `aria-describedby`, `aria-checked="mixed"`);
- видимый фокус (`:focus-visible`) и учтён `prefers-reduced-motion`.

## Разработка

```bash
npm install              # установка зависимостей (подключает git-хуки)
npm run storybook        # Storybook на http://localhost:6006
npm run build            # сборка библиотеки в dist/
npm run test             # unit-тесты (Vitest + тесты stories)
npm run test:coverage    # unit-тесты с покрытием
npm run test:visual      # скриншотные тесты (Playwright против Storybook)
npm run typecheck        # проверка типов
npm run lint             # ESLint
npm run format           # Prettier
```

Pre-commit (husky + lint-staged): авто-fix lint/формата по staged-файлам + прогон unit-тестов.

## CI (GitHub Actions)

| Workflow                      | Триггер                       | Что делает                                                                                                                                                                                        |
| ----------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`                      | `pull_request` → `main`       | Install → параллельно Lint, Typecheck, Unit tests, Build (lib + Storybook + `npm pack`), Visual tests; при падении — артефакты (coverage, скриншоты-диффы, trace)                                 |
| `update-visual-snapshots.yml` | `workflow_dispatch` (вручную) | Пересъёмка эталонов скриншотов на ubuntu и коммит в выбранную ветку (`[skip ci]`)                                                                                                                 |
| `beta-release.yml`            | `push` → `next` (+ dispatch)  | Guard'ы prerelease-состояния → проверки (lint/typecheck/unit/visual/build) → `changeset publish --no-git-tag` (тег `beta` — из `pre.json`). Без git-записей. Аутентификация — OIDC (без секретов) |
| `release.yml`                 | `push` → `main` (+ dispatch)  | Guard'ы (нет pre-режима, версия стабильная, `repository.url`) → проверки → changesets/action: Release PR, затем публикация `latest` + git-тег + GitHub Release. OIDC, без секретов                |
| `deploy-storybook.yml`        | `push` → `main` (+ dispatch)  | Сборка Storybook с `STORYBOOK_BASE=/clover-view/` → публикация на GitHub Pages через `upload-pages-artifact` + `deploy-pages`                                                                     |

Публикация пакета и деплой Storybook на обычном PR не выполняются.

### Обязательные status checks для merge

Настройка репозитория (однократно): **Settings → Branches → branch protection rule для `main`**:

1. Enable _Require a pull request before merging_;
2. Enable _Require status checks to pass before merging_ и выбрать: `Lint`, `Typecheck`, `Unit tests`, `Build`, `Visual tests`;
3. (опционально) _Require branches to be up to date before merging_.

### Эталоны визуальных тестов

Эталоны в `tests/visual/__screenshots__/` снимаются в **linux-окружении** (ubuntu, версия Playwright зафиксирована lock-файлом). Локальный запуск `npm run test:visual` на macOS может показывать расхождения по шрифтам — это ожидаемо. Обновление эталонов — только вручную через workflow **Update visual snapshots** (или локально на linux). Автоматическое обновление в CI запрещено.

## Релизы

Версионирование — SemVer через [Changesets](https://github.com/changesets/changesets). Схема: **`main` → стабильные релизы (`latest`)**, **`next` → beta (`X.Y.Z-beta.N`, dist-tag `beta`)**.

### Beta (ветка `next`)

```bash
# один раз
git checkout -b next origin/main
npx changeset pre enter beta && git add .changeset/pre.json && git commit -m "chore: enter beta mode" && git push -u origin next

# каждый релиз
npm run changeset                      # описать изменение
npx changeset version                  # X.Y.Z-beta.N+1 (+ changelog)
git commit -am "chore(release): X.Y.Z-beta.N+1" && git push   # → CI публикует
```

Установка beta: `npm install @matushini/clover-view-ui@beta`. Без тега npm ставит стабильную `latest`.

**Настройка npm Trusted Publisher** (однократно, npmjs.com → пакет → Settings → Trusted publishing):

| Поле                 | Значение                                  |
| -------------------- | ----------------------------------------- |
| Organization or user | `Matushini97`                             |
| Repository           | `clover-view`                             |
| Workflow filename    | `beta-release.yml`                        |
| Environment          | пусто                                     |
| **Allowed actions**  | ✅ **Allow `npm publish`** (обязательно!) |

⚠️ Конфигурации, созданные после 03.09.2026, по умолчанию разрешают только `npm stage publish`. Без явного «Allow npm publish» публикация из CI падает с `E403: OIDC permission denied for this action`. Также `repository.url` в `package.json` должен точно совпадать с GitHub-репозиторием.

Завершение prerelease (руками, без автомерджа): в `next` — `npx changeset pre exit && npx changeset version`, затем PR `next` → `main`. Подробно — [docs/release-process.md](docs/release-process.md).

### Stable

Workflow **Release** (`.github/workflows/release.yml`) запускается на push в `main`:

1. Guard'ы: нет `.changeset/pre.json`; версия без prerelease-суффикса; `repository.url` совпадает с репозиторием.
2. Проверки: lint, format, typecheck, unit, visual, build.
3. **changesets/action**: есть changesets → создаёт **Release PR** (версии + CHANGELOG); changesets применены (merge Release PR) → публикует `latest`, ставит git-тег и создаёт GitHub Release.

Обычный merge в `main` ничего не публикует — только обновляет Release PR.

Переход из beta в stable: в `next` выполнить `npx changeset pre exit && npx changeset version`, затем PR `next` → `main`.

## Документация компонентов (Storybook)

Автодеплой на GitHub Pages при push в `main`:

**https://matushini97.github.io/clover-view/**

Локально: `npm run storybook` → http://localhost:6006.

### Оформление

Storybook настроен под бренд библиотеки, а не дефолтную тему:

| Элемент                    | Файл                            | Что даёт                                                                                                                     |
| -------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Тема UI + docs             | `.storybook/theme.ts`           | тёмный сайдбар `#0b1220`, акцент `#34d399`, светлая «бумажная» тема документации                                             |
| Тема UI + бейдж версии     | `.storybook/manager.tsx`        | `addons.setConfig` (тема, корневые группы, тулбар) + кастомный TOOLEXTRA: бейдж `v0.2.0` из `package.json` со ссылкой на npm |
| Заголовок вкладки браузера | `.storybook/manager-head.html`  | свой favicon, `theme-color: #0b1220`, `meta description`                                                                     |
| Логотип и иконка           | `.storybook/public/`            | `logo.svg` в шапке сайдбара, `favicon.svg`                                                                                   |
| Стили документации         | `.storybook/storybook.css`      | заголовки, таблицы props, блоки кода, превью историй                                                                         |
| MDX-блоки                  | `.storybook/blocks/Callout.tsx` | акцентированные блоки (note / tip / warning) в документации                                                                  |

### Структура документации

```
Введение/
  Обзор              — установка, каналы версий, принципы, состав библиотеки
Components/
  Button             — автодокументация из JSDoc + истории
  Checkbox
  Input
Основы/
  Доступность        — клавиатура, фокус, ARIA-атрибуты
  Тестирование       — unit, visual, Storybook как тестовая поверхность
  Цвета и токены     — палитра, радиусы, отступы, типографика
```

Порядок групп задаётся `options.storySort` в `.storybook/preview.tsx`; прочие группы (`*`) идут после «Основ».

### Бейдж версии

В тулбаре справа — бейдж со ссылкой на npm:

- стабильная версия: зелёный бейдж `v0.2.0`;
- prerelease: янтарный бейдж `beta 0.1.0-beta.2`.

Версия читается из `package.json` при сборке, поэтому после `changeset version` бейдж обновляется автоматически. Логика — `.storybook/manager.tsx` (`types.TOOLEXTRA`).

### Особенности

- **Проекции** добавлены кастомные: Компакт (375), Планшет (768), Десктоп (1280).
- **Фон** историй — нейтральный `surface`, чтобы компоненты было видно на белом канвасе.
- **Controls** отсортированы `requiredFirst`, развёрнуты по умолчанию, скрыты технические props (`key`, `ref`, `className`).
- **Props-таблицы** генерируются из JSDoc (`react-docgen-typescript`), нативные props React не засоряют документацию.
- **A11y-панель** (`@storybook/addon-a11y`) показывает нарушения доступности для каждой истории.

Workflow `deploy-storybook.yml`: сборка с `STORYBOOK_BASE=/clover-view/` (базовый путь для project pages) → `upload-pages-artifact` → `deploy-pages`. Права только `pages: write` + `id-token: write`, не зависит от публикации npm.

Первичная настройка (однократно): Settings → **Pages** → Source: **GitHub Actions**.

## Документация проекта

| Документ                                             | Содержание                                                                   |
| ---------------------------------------------------- | ---------------------------------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md)         | структура проекта, слои, публичный API, сборка                               |
| [docs/development.md](docs/development.md)           | локальный запуск, добавление компонента, unit/visual тесты, changeset        |
| [docs/release-process.md](docs/release-process.md)   | SemVer, beta/stable-релизы, dist-tags, guard'ы                               |
| [docs/repository-setup.md](docs/repository-setup.md) | настройка Actions, Pages, Trusted Publishing, branch protection, ограничения |
| [docs/cicd-theory.md](docs/cicd-theory.md)           | конспект по CI/CD: GitHub Actions vs GitLab CI, SemVer                       |

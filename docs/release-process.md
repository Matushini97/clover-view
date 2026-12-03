# Релизный процесс

Релизы управляются через [Changesets](https://github.com/changesets/changesets). Registry — публичный npm (`registry.npmjs.org`, см. `.npmrc`).

## SemVer

Версия `MAJOR.MINOR.PATCH`:

| Уровень   | Когда                                                                                       |
| --------- | ------------------------------------------------------------------------------------------- |
| **patch** | исправления багов, не меняющие публичный API                                                |
| **minor** | новая обратно совместимая функциональность (новый компонент/prop с дефолтом)                |
| **major** | несовместимые изменения публичного API (удаление/переименование props, изменение поведения) |

Проект в `0.x.y`: пока API не объявлен стабильным, minor может содержать ломающие изменения — но это всё равно фиксируется changeset'ом явно.

## Как добавить changeset

1. Измените код.
2. `npm run changeset` — выбрать пакет, уровень (patch/minor/major), описание.
3. Закоммитьте markdown-файл из `.changeset/` вместе с кодом.

Изменения без changeset блокируются review-процессом: если PR меняет `src/`, публичный API или стили — changeset обязателен.

## Stable-релиз (основной flow)

1. В feature-ветке добавлен changeset.
2. PR проходит CI (lint/typecheck/build/unit/visual).
3. Merge в `main`.
4. Workflow **Release** (push в `main`) запускает changesets/action:
   - если есть необработанные changesets — создаёт/обновляет **Release PR** с новыми версиями и changelog;
   - после merge самого Release PR публикует пакет в npm (`latest`) и ставит git-тег.
5. Повторная публикация существующей версии пропускается (changeset publish идемпотентен).

Обычный merge в `main` **не публикует** напрямую — только обновляет Release PR. Публикация происходит при merge Release PR. Циклические запуски исключены: workflow проверяет наличие готовых changesets.

## Beta-релиз (ветка `next`)

Beta публикуется **из ветки `next`** — отдельной долгоживущей prerelease-ветки. `main` beta-workflow не трогает, прямых push в `main` нет, Rulesets не ослабляются.

Распределение ответственности:

| Где выполняется                | Что                                                                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Разработчик, локально в `next` | `changeset pre enter beta` (однократно), `npm run changeset`, **`changeset version`** + коммит версий                                                           |
| CI, на push в `next`           | проверки (lint/typecheck/unit/visual/build) и **`changeset publish --no-git-tag`** (в pre-режиме тег `beta` берётся из `pre.json`) — без git-записей и без push |

### 1. Создание ветки `next` (однократно)

```bash
git fetch origin
git checkout -b next origin/main
npx changeset pre enter beta          # создаёт .changeset/pre.json — коммитится только в next
git add .changeset/pre.json
git commit -m "chore: enter beta prerelease mode"
git push -u origin next
```

Push в `next` запускает workflow **Beta release**; первый запуск упадёт на guard'е «версия не prerelease» — это ожидаемо, пока не выполнено `changeset version`.

### 2. Добавление changesets

В `next` (или в feature-ветке с merge в `next`): `npm run changeset` → коммитить markdown из `.changeset/` вместе с кодом.

### 3. Подготовка публикации (version — руками, в `next`)

```bash
npx changeset version    # X.Y.Z-beta.N+1, changelog; changesets архивируются в .changeset/pre/
git commit -am "chore(release): X.Y.Z-beta.N+1"
git push                 # push в next → CI публикует
```

`changeset version` в prerelease-режиме увеличивает только prerelease-суффикс (`0.1.0-beta.0` → `0.1.0-beta.1`), потреблённые changesets переносятся в `.changeset/pre/` (нужны для финальной стабильной версии).

### 3.1. Первая публикация (ручная, один раз)

Пакета ещё нет на npm, а Trusted publisher настраивается только для существующего пакета — поэтому самую первую beta публикуем локально **вручную**, прямой командой npm (не `changeset publish`):

```bash
git fetch origin
git checkout next && git pull     # ветка в prerelease-режиме, версия 0.1.0-beta.0
npm ci
npm run lint && npm run typecheck && npm run test -- --project=unit
npm run build
npm pack --dry-run                # убедиться, что в пакете только dist/ + README + package.json
npm login                         # сеансовый web-login (2FA)
npm publish --tag beta            # publishConfig.access=public уже в package.json; OTP — по запросу
```

После публикации — обязательно проверить dist-tags:

```bash
npm view @matushini97/clover-view-ui dist-tags
# ожидается: { beta: '0.1.0-beta.0' }
```

Если npm дополнительно создал `latest`, указывающий на prerelease — **убрать его**, иначе `npm install @matushini97/clover-view-ui` начнёт ставить beta, а CI- guard в workflow будет блокировать публикации:

```bash
npm dist-tag rm @matushini97/clover-view-ui latest
```

Дальше настроить Trusted Publisher (см. раздел «Аутентификация npm») — и повторная публикация токеном/вручную не нужна: CI на push в `next` идемпотентно пропустит уже опубликованную `0.1.0-beta.0`.

### 4. Публикация (CI)

Workflow на push в `next`:

1. Guard'ы: есть `pre.json` с тегом `beta`; версия в `package.json` — prerelease с суффиксом `-beta`; нет неза-version'нутых changesets в `.changeset/*.md`; npm-тег `latest` не указывает на prerelease (иначе — понятная ошибка с инструкцией);
2. проверки и сборка;
3. `changeset publish --no-git-tag` — в prerelease-режиме публикует автоматически с npm-тегом из `pre.json` (`beta`; явный `--tag` в pre-режиме запрещён changesets); только непубликованные версии (идемпотентно), `latest` не затрагивается, git-операций нет; аутентификация — OIDC Trusted Publishing.

Ручной запуск: Actions → **Beta release** → Run workflow (ветка `next`); опция `dry_run` — только проверки и tarball-артефакт.

### 5. Установка beta

```bash
npm install @matushini97/clover-view-ui@beta
```

`npm install @matushini97/clover-view-ui` без тега продолжает ставить стабильную версию (`latest`).

### 5.1. Проверка опубликованных версий и dist-tags

```bash
npm view @matushini97/clover-view-ui versions            # список версий
npm view @matushini97/clover-view-ui dist-tags           # beta: X.Y.Z-beta.N; latest — только стабильная
npm view @matushini97/clover-view-ui@beta version        # что реально ставит @beta
npm dist-tag ls @matushini97/clover-view-ui              # то же в компактном виде
```

Контрольные утверждения:

- `beta` всегда указывает на последнюю prerelease-версию из `next`;
- `latest` либо отсутствует (до первого stable), либо указывает **только** на стабильную версию — prerelease в `latest` недопустим;
- повторный запуск CI без новой версии: в логе «0 packages», новых версий не появляется.

### 6. Завершение prerelease → стабильный релиз

Выполняется **вручную**, автоматического merge `next` → `main` нет:

```bash
# в ветке next
npx changeset pre exit    # выйти из prerelease-режима
npx changeset version     # X.Y.Z-beta.N → X.Y.Z (архив .changeset/pre/ применяется повторно)
git commit -am "chore(release): X.Y.Z"
git push
```

Затем PR `next` → `main` (в нём НЕ должно остаться `.changeset/pre.json` — после `pre exit` + `version` он удаляется) и публикация `latest` из `main` по stable-процессу.

### Гарантии разделения beta / stable

|           | beta                                           | stable                           |
| --------- | ---------------------------------------------- | -------------------------------- |
| Ветка     | `next`                                         | `main`                           |
| Триггер   | push в `next` (+ ручной dispatch)              | push/merge в `main` (Release PR) |
| npm-тег   | `beta`                                         | `latest`                         |
| Версия    | `X.Y.Z-beta.N`                                 | `X.Y.Z`                          |
| pre-режим | `pre.json` с `"tag": "beta"` (только в `next`) | pre-режим выключен               |
| git push  | не выполняется (`contents: read`)              | не выполняется в обход PR        |

## Git-теги и GitHub Releases

Beta-публикации идут с `--no-git-tag` (без git-тегов). Git-теги `@matushini97/clover-view-ui@<version>` и GitHub Releases создаются на stable-релизах.

## Аутентификация npm (Trusted Publishing / OIDC)

Публикация использует **npm Trusted Publishing** — без секретов:

- в workflow: `permissions: id-token: write`; npm CLI (≥ 11.5.1) сам обменивает GitHub OIDC id-token на одноразовый токен (фактическая версия npm проверяется шагом workflow и при необходимости обновляется);
- на npmjs.com: страница пакета → Settings → Trusted publisher → GitHub Actions:

  | Поле              | Значение                                                         |
  | ----------------- | ---------------------------------------------------------------- |
  | npm package       | `@matushini97/clover-view-ui`                                    |
  | GitHub owner      | `Matushini97`                                                    |
  | Repository        | `clover-view`                                                    |
  | Workflow filename | **`beta-release.yml`** — точное имя файла в `.github/workflows/` |
  | Environment       | пусто (GitHub Environment не используется)                       |

- `NPM_TOKEN`/`NODE_AUTH_TOKEN` не используются и в workflow не передаются; для публикаций через trusted publisher npm включает provenance.

**Порядок перехода:** (1) ручная первая публикация — раздел 3.1; (2) настройка Trusted publisher в интерфейсе npm; (3) OIDC-workflow в `next` → последующие beta публикуются без секретов. `NPM_TOKEN` в secrets не создаётся.

**Проверка OIDC:** рабочий запуск workflow после настройки trusted publisher подтверждает механику (guard'ы, «0 packages» при уже опубликованной версии), но сам OIDC-обмен аутентификации происходит только при публикации **новой** версии — фактическая проверка: первый же следующий changeset → `X.Y.Z-beta.1` (или одиночный test-changeset «ci: verify OIDC» → version → push). Ошибка `403` при этом означает несовпадение конфигурации trusted publisher (owner/repository/workflow filename) — исправляется на стороне npm, обходов в workflow не предусмотрено.

Permissions beta-workflow: `contents: read` (записей в git нет) + `id-token: write` (нужен только для OIDC-обмена). Настройка Trusted publisher выполняется вручную в интерфейсе npm — workflow её не выполняет.

## Ручные команды (локально)

```bash
npm run changeset        # добавить changeset
npx changeset pre enter beta  # включить prerelease-режим (в next)
npx changeset version    # применить changesets: версии + changelog
npx changeset publish --no-git-tag  # публикация (обычно делает CI; в pre-режиме тег берётся из pre.json)
```

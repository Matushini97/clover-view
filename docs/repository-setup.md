# Настройка репозитория (однократно)

Что нужно настроить в GitHub и npm, чтобы пайплайн работал полностью.

## 1. GitHub Actions

Settings → **Actions** → General:

- Actions permissions: _Allow all actions and reusable workflows_;
- Workflow permissions: _Read repository contents and packages permissions_ (workflows задают свои `permissions` явно).

## 2. GitHub Pages

Settings → **Pages**:

- **Source**: `GitHub Actions` (не «Deploy from a branch»).

Проверка API:

```bash
curl -s -H "Authorization: Bearer $TOKEN" \
  https://api.github.com/repos/<owner>/<repo>/pages
# build_type должен быть "workflow"
```

Сайт: `https://<owner>.github.io/<repo>/`

Workflow `deploy-storybook.yml` собирает Storybook с `STORYBOOK_BASE=/<repo>/` — базовый путь обязателен для project pages, иначе ассеты 404.

## 3. npm Trusted Publishing (основное)

Секреты **не нужны**: публикация идёт через OIDC.

npmjs.com → **Packages** → `@matushini/clover-view-ui` → **Settings** → **Trusted publishing** → _Add trusted publisher_ → GitHub Actions.

Нужно **две** конфигурации:

| Workflow filename  | Назначение                      | Allowed actions                               |
| ------------------ | ------------------------------- | --------------------------------------------- |
| `beta-release.yml` | публикация beta из ветки `next` | ✅ Allow npm publish                          |
| `release.yml`      | публикация stable из `main`     | ✅ Allow npm publish<br>✅ Allow npm dist-tag |

⚠️ Важные детали:

- Конфигурации, созданные **после 03.09.2026**, по умолчанию разрешают только `npm stage publish`. Без явного «Allow npm publish» публикация падает с `E403: OIDC permission denied for this action`.
- Существующую конфигурацию **нельзя изменить** — только удалить и создать заново.
- Новая конфигурация должна завершить первый успешный publish в течение **2 дней**, иначе истекает.
- `repository.url` в `package.json` должен **точно** совпадать с GitHub-репозиторием (`git+https://github.com/<owner>/<repo>.git`). Это проверяет guard в `release.yml`.
- Workflow filename — только имя файла с расширением, без пути.

Проверка, что OIDC работает: в логе publish должно быть

```
No NPM_TOKEN found, but OIDC is available - using npm trusted publishing
◇  Successfully published: @matushini/clover-view-ui@X.Y.Z
```

## 4. Рекомендуемое усиление безопасности

После того как Trusted Publishing заработал:

Settings пакета → **Publishing access** → _Require two-factor authentication and disallow tokens_.

Тогда публиковать сможет только CI через OIDC — долгоживущие токены перестанут работать. Побочный эффект: локальный `npm publish` тоже потребует OIDC (то есть станет невозможен) — это осознанный выбор в пользу безопасности.

## 5. Branch protection (обязательные checks)

Репозиторий **публичный** — правила доступны на бесплатном тарифе. Для приватных репозиториев GitHub требует Team/Enterprise.

Settings → **Branches** → Add rule для `main`:

1. ✅ Require a pull request before merging
2. ✅ Require status checks to pass before merging → выбрать: `Lint`, `Typecheck`, `Unit tests`, `Build`, `Visual tests`
3. (опционально) ✅ Require branches to be up to date before merging

## 6. Ветки

| Ветка  | Назначение                          | Защита                 |
| ------ | ----------------------------------- | ---------------------- |
| `main` | стабильные релизы, деплой Storybook | PR + required checks   |
| `next` | beta-канал                          | push разрешён напрямую |

## 7. Проверка после настройки

```bash
# 1. PR CI
git checkout -b smoke && git commit --allow-empty -m "test: ci" && git push -u origin smoke
# открыть PR и убедиться, что 5 checks зелёные

# 2. Beta
# push в next с новым changeset → Actions → Beta release → success

# 3. Stable
# PR next → main → merge → Actions → Release → Release PR/publish

# 4. Pages
curl -s -o /dev/null -w "%{http_code}\n" https://<owner>.github.io/<repo>/
```

## Известные ограничения

| Ограничение                                      | Причина / обход                                                                                                 |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Локальные visual-тесты на macOS показывают диффы | Эталоны сняты на ubuntu; источник истины — CI. Локально можно пересъёмкой на Linux-контейнере                   |
| Первый prerelease ставит `latest` на beta        | Поведение changesets для пакетов без стабильных релизов; guard это учитывает, после первого stable исправляется |
| `latest` нельзя снять при passkey-2FA            | Классический токен не даёт OTP для dist-tags; обходится правилом «Allow npm dist-tag» у Trusted Publisher       |
| `0.0.0-stage` в списке версий                    | Служебная заглушка staged publishing, в dist-tags не участвует                                                  |
| Provenance не генерируется                       | Репозиторий... публичный, но пакет публикуется без `--provenance`; при желании включается флагом                |

# NomiSite — контекст проекта

Статус: среда развёрнута, проект создан, localhost работает. Вёрстка ещё не начата.

## Что это

Статический сайт-лендинг по макетам Figma проекта «Марина Федорова. Artdirection.
Трекер для животных (Nomi)». Стек — Vite + React 19 + TypeScript + Tailwind CSS v4.
Сборка через `npm run build`, линт через `npm run lint`.

## Корень проекта

Команды запускаются **из корня `D:\РАБОТА\Project\NomiSite`** — там лежит
обвязочный `package.json`, который перенаправляет вызовы в приложение через
`npm --prefix nomi-site`.

Сам сайт: `D:\РАБОТА\Project\NomiSite\nomi-site` — создан из шаблона
`frontend-developer-kit/frontend-developer` как самостоятельный проект: свой
`package.json`, git-репозиторий, `.mcp.json`.

## Команды

Из корня `D:\РАБОТА\Project\NomiSite`:

| Роль      | Команда               | Что делает                        |
| --------- | --------------------- | --------------------------------- |
| install   | `npm install`         | ставит зависимости приложения     |
| build     | `npm run build`       | прод-сборка (`tsc -b && vite build`) |
| test      | `npm run lint`        | oxlint                            |
| check     | `npm run typecheck`   | проверка типов (`tsc -b`)         |

Эквивалент напрямую в `nomi-site`: `npm install`, `npm run build`, `npm run lint`,
`npm run typecheck`, `npm run format`, `npm run preview`.

**`npm run dev` — это сервер, он не завершается.** Поэтому в список
автоматических команд проекта он не входит: инструменты проверки ждут от команды
завершения и помечают вечный сервер как сбой. Запускать `dev` вручную, когда нужно
посмотреть сайт.

Проверено: `npm install` (45 пакетов), `npm run build` (успешно), `npm run lint`
(0 ошибок, 2 предупреждения в шаблонном `src/lib/anim.tsx`), `npm run typecheck`
(успешно), dev-сервер отвечает `200` на `http://localhost:5173/`.

## Окружение

- Node.js `v26.15.1`, npm `11.21.3` — установлены через winget.
- Путь Node: `C:\Program Files\nodejs`. **В системный PATH прописан** (в новых
  консолях находится сам). В сессиях, открытых ДО установки (как консоль Craft),
  PATH остаётся старым — на этот случай в
  `%LOCALAPPDATA%\Microsoft\WindowsApps\` положены обёртки `node.cmd`, `npm.cmd`,
  `npx.cmd`, которые вызывают реальные файлы из `C:\Program Files\nodejs`.
  После перезапуска VS Code/консоли обёртки безвредны и не мешают.
- Git установлен, репозиторий инициализирован, коммиты сделаны.
- `.env` игнорируется git (проверено `git check-ignore .env`).

## Figma

Bridge подключён, файл открыт в Figma Desktop.

- Файл: **«Марина Федорова. Artdirection. Верстка»**
- `fileKey`: `RVAPbNc9OrLSwFGtEgiRxd`
- Страница «Верстка» (`1:11`) — экраны.
- Страница «Адаптивы» (`1:9`) — versioned-секции и раскадровки.

### Компоненты (мастера — в этом файле)

16 Component Set: `site-header` (4 варианта), `round-button` (4), `Buttons` (9),
`brand-logo` (2), `link` (2), `Check` (2), `site-footer` (2), `feature-cards` (2),
`Main-app` (2), `Charts` (2), `pet-settings-widget` (2), `pet-location-widget` (2),
`Activity statistics` (2), `Input` (4), `Pre-order` (3), `Frame 1321315907` (2).
Плюс 72 одиночных компонента.

### Токены (забрать в `@theme` при вёрстке)

Цветовых *стилей* нет — цвета живут в **переменных**. Коллекции:

- **Primitives** (62): `neutral/1…9`, `sunset-orange/1…10`, `primary/1…10`,
  `white-alpha/0…10`, `black-alpha/0…13`, `brown-alpha/0…4`, `orange-main`,
  `primary/dop/gray`.
- **Semantic** (71, режим Light): `text/*`, `bg/*`, `border/*`, `utility/*`,
  `icon/*` — алиасы на Primitives.
- **Spacing** (25): `Primitive/spacing0…120`, `Semantic/{desktop|tablet|mobile}/…`.
- **Radius** (7): `radius0, 8, 16, 20, 24, 32, 999`.

### Типографика

42 текстовых стиля с трёхзонной шкалой: `1920/*` (Display-300/128/40, H2-72,
H3-48, H4/32, Body/24…12), `768/*` (H1-64, H2-48, Display-128, H4/32, Body/24…13),
`390/*` (H1-48, H2-36, H3-36, H4-20, Display-24/64, Body/20…13).

Шрифт по умолчанию — **Inter**. В файле ранее встречался Roboto и ручные размеры —
при вёрстке сверить с реальными слоями.

## Публикация (GitHub Pages)

- Репозиторий: https://github.com/pevalkin-del/nomi-site
- Сайт: **https://pevalkin-del.github.io/nomi-site/**
- Ветка по умолчанию: `main`. Push в `main` → автоматический деплой.
- В `vite.config.ts` задан `base: '/nomi-site/'` для сборки (в dev — `'/'`),
  иначе ресурсы на Pages не находились бы.

Workflow в `.github/workflows/`:

- `deploy.yml` — `npm ci` → `lint` → `build` → выгрузка `dist` на Pages.
- `gitleaks.yml` — скан всей истории на секреты. Штатный `gitleaks-action` на
  первом пуше падает (сравнивает с несуществующим предыдущим коммитом), поэтому
  бинарник gitleaks запускается напрямую.

Проверено: оба workflow успешны, живой сайт отдаёт `200`, JS/CSS/favicon — `200`.

## Ассеты

- Растровые фото: целевая папка `nomi-site/src/assets/photo/`.
- Вектор/иконки: `nomi-site/src/assets/icons/` (SVG через Bridge или экспорт). 
- Готовых файлов ещё нет — папки создаются при вёрстке.

## Блокеры и открытые вопросы

1. **Адаптивы не подтверждены.** Страница «Адаптивы» содержит раскадровки
   (ширины 5840–15640 px — кадры сцены) и служебную секцию `Section 2` с десятками
   одноимённых фреймов `… / state-0X`. Непонятно, какие фреймы — эталон для
   desktop, для tablet (768) и mobile (390). **Нужно решение студента.**
2. **Порт Figma-сервера.** Шаблонный `.mcp.json` указывает на `127.0.0.1:3845`,
   а работа идёт через Utopy Bridge на другом порту. На вёрстку не влияет, но
   при передаче другому инструменту учесть.

## Следующее действие

1. Согласовать, с какой секции начинать вёрстку (по умолчанию — `01 / scene-01 / hero`).
2. Получить от студента эталонные фреймы по трём ширинам либо подтверждение, что
   адаптивы ещё не готовы (тогда — desktop-only первым проходом).

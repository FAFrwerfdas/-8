# WorkFlow — Helpdesk, SLA и SSR-портал базы знаний

Полностековая система обработки клиентских обращений на Nuxt 4, TypeScript, Drizzle ORM и PostgreSQL.

## Проблема и решение
Поддержка теряет обращения между чатами и таблицами, нарушает сроки SLA и путает внутренние заметки инженеров с ответами клиенту. WorkFlow объединяет публичный индексируемый портал документации (SSR / prerender) и защищённый кабинет заявок (SPA) с ролевой моделью, графом допустимых статусов, обязательной причиной эскалации, контролем SLA, вложениями и уведомлениями.

## Стек
- **Frontend / SSR:** Nuxt 4, Vue 3, TypeScript
- **Backend / API:** Nitro (`server/api`), доменные сервисы (`server/services`), Zod (`shared/utils/validation.ts`)
- **База данных:** PostgreSQL 16, Drizzle ORM + миграции (`server/db`)
- **Тесты и CI:** Vitest, Playwright, ESLint, GitHub Actions

## Архитектура
- `app/pages/`, `app/components/`, `app/layouts/` — UI-слой без прямых вызовов `$fetch`.
- `app/features/*` — доменные API-клиенты (`auth`, `requests`, `comments`, `customers`, `users`, `attachments`, `notifications`, `admin`).
- `shared/` — изоморфные типы, правила переходов статусов (`ALLOWED_STATUS_TRANSITIONS`), ограничения вложений и Zod-схемы.
- `server/api/` -> `server/services/` -> `server/db/` — тонкие контроллеры, бизнес-логика и доступ к PostgreSQL.

Подробности: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/TRADEOFFS.md](docs/TRADEOFFS.md), [docs/PERFORMANCE.md](docs/PERFORMANCE.md), [AI_USED.md](AI_USED.md).

## Запуск через Docker Compose
```bash
cp .env.example .env
docker compose up --build -d
docker compose exec app npx drizzle-kit push --force
docker compose exec app node --input-type=module -e "import('./server/db/seed.ts')"
```
Приложение откроется на `http://localhost:3000`.

## Локальный запуск для разработки
```bash
npm ci
cp .env.example .env
docker compose up -d db
npx drizzle-kit push --force
npm run db:seed
npm run dev
```

## Демо-аккаунты (синтетические данные из `seed.ts`)

| Роль | Email | Пароль |
| --- | --- | --- |
| Admin | `admin@workflow.ru` | `password123` |
| Operator | `operator@workflow.ru` | `password123` |
| Agent | `agent@workflow.ru` | `password123` |
| Client (АО «Вектор») | `client@vector.ru` | `password123` |
| Client (ООО «СеверЛогистик») | `client@severlog.ru` | `password123` |

## Тестирование
```bash
npm run lint
npm run typecheck
npm run test:unit
npm run test:e2e
```

## Демо и видеообзор
- **Демо-видео (5 минут):** [Смотреть видеообзор на YouTube](https://youtu.be/UANBdHilw9w)
- **Сценарий демонстрации:** [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)
- **Локальный стенд (Docker Compose):** `http://localhost:3000` (запуск командой `docker compose up --build -d`)

## Сложные места
- **Оптимистичная блокировка (`409 Conflict`):** сравнение `expectedUpdatedAt` защищает заявку от перезаписи при одновременном редактировании двумя операторами.
- **Гибридный рендеринг:** публичные страницы отдают HTML с `canonical` и `404` для неизвестных `slug`, а приватный кабинет работает в режиме `ssr: false` без риска утечки кеша между ролями.
- **Валидация вложений на обеих границах:** единая функция `validateAttachmentMeta` проверяет лимит 5 файлов, потолок 5 МБ и белый список MIME-типов.

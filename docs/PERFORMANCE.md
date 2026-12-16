# Performance Audit

Замер выполнен на production-сборке (`npm run build && npm run preview`) в локальном Chromium (режим инкогнито, Lighthouse Desktop, без сторонних расширений).

## Применённые оптимизации
- Разделение маршрутов через `routeRules`: статический `prerender: true` для `/faq`, заголовки `cache-control: public, max-age=60` для `/`, `/help`, `/articles/**`, клиентский режим `ssr: false` для кабинета.
- Лёгкая встроенная SVG-графика на первом экране `/` вместо тяжёлых растровых баннеров.
- Отмена устаревших поисковых запросов через `AbortController` и счётчик последовательности в `useRequestsSearch`.

## Таблица замеров (Lighthouse Desktop)

| Маршрут | Режим | Performance | FCP | LCP | TBT | CLS | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | SSR + cache headers | 100 | 0.3 s | 0.3 s | 0 ms | 0 | 0.3 s |
| `/faq` | Prerender | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 0.2 s |
| `/help` | SSR + cache headers | 90 | 0.5 s | 0.5 s | 0 ms | 0 | 8.5 s |

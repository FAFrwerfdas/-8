# Performance Audit

Замер выполняется на production-сборке (`npm run build && npm run preview`) в сопоставимых условиях (локальный Chromium / Lighthouse Desktop и Mobile, без сторонних расширений).

## Применённые оптимизации
- Разделение маршрутов через `routeRules`: статический `prerender: true` для `/faq`, заголовки `cache-control: public, max-age=60` для `/`, `/help`, `/articles/**`, клиентский режим `ssr: false` для кабинета.
- Лёгкая встроенная SVG-графика на первом экране `/` вместо тяжёлых растровых баннеров.
- Отмена устаревших поисковых запросов через `AbortController` и счётчик последовательности в `useRequestsSearch`.

## Таблица замеров (заполните фактическими числами вашего прогона Lighthouse)

| Маршрут | Режим | Performance | LCP | CLS | TTFB |
| --- | --- | --- | --- | --- | --- |
| `/` | SSR + cache headers | _впишите балл_ | _мс_ | _значение_ | _мс_ |
| `/faq` | Prerender | _впишите балл_ | _мс_ | _значение_ | _мс_ |
| `/articles` | SSR + cache headers | _впишите балл_ | _мс_ | _значение_ | _мс_ |

import { test, expect } from '@playwright/test'

test.describe('WorkFlow E2E и Regression-сценарии (Задания 4–8)', () => {
  test('Полный цикл: login -> create request -> assign -> escalate with reason -> attachment -> comment -> logout', async ({ page }) => {
    const uniqueTitle = `E2E Заявка ${Date.now()}`

    // 1. Login (под ролью Operator)
    await page.goto('/login')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="email"]', 'operator@workflow.ru')
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/requests')

    // Проверка синхронизации после refresh
    await page.reload()
    await expect(page).toHaveURL('/requests')
    await expect(page.locator('h1')).toContainText('Заявки')

    // 2. Create request
    await page.click('text=+ Создать заявку')
    await expect(page).toHaveURL('/requests/new')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="text"]', uniqueTitle)
    await page.fill('textarea', 'Автоматический E2E-тест создания и обработки заявки')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/\/requests\/\d+/)
    await expect(page.locator('h1')).toContainText(uniqueTitle)

    // 3. Assign & Change status to in_progress
    const selects = page.locator('select.form-control')
    const refreshAfterStatus = page.waitForResponse(
      res => res.url().includes('/api/requests/') && res.request().method() === 'GET' && res.status() === 200,
    )
    await selects.nth(0).selectOption('in_progress')
    await refreshAfterStatus
    await expect(page.locator('.badge').first()).toContainText('В работе')

    const refreshAfterAssign = page.waitForResponse(
      res => res.url().includes('/api/requests/') && res.request().method() === 'GET' && res.status() === 200,
    )
    await selects.nth(1).selectOption({ index: 1 })
    await refreshAfterAssign

    // 4. Escalate with mandatory reason
    await selects.nth(0).selectOption('escalated')
    await page.fill('textarea[placeholder*="причину эскалации"]', 'Требуется помощь инженера 3-й линии')
    const refreshAfterEscalate = page.waitForResponse(
      res => res.url().includes('/api/requests/') && res.request().method() === 'GET' && res.status() === 200,
    )
    await page.click('button:has-text("Подтвердить")')
    await refreshAfterEscalate

    await expect(page.locator('.badge').first()).toContainText('Эскалирована')
    await expect(page.locator('text=Требуется помощь инженера 3-й линии')).toBeVisible()

    // 5. Upload valid attachment (.txt)
    await page.setInputFiles('input[type="file"]', 'public/sample-log.txt')
    await expect(page.locator('text=sample-log.txt')).toBeVisible()

    // 6. Comment (без дублирования)
    await page.fill('textarea[placeholder*="Напишите ответ"]', 'Комментарий из Playwright E2E')
    await page.click('button:has-text("Отправить")')
    await expect(page.locator('text=Комментарий из Playwright E2E')).toHaveCount(1)

    // 7. Проверка админ-аналитики
    await page.click('text=Аналитика и SLA')
    await expect(page).toHaveURL('/admin/analytics')
    await expect(page.locator('h1')).toContainText('Аналитика службы поддержки')

    // 8. Logout и проверка приватного маршрута /requests
    await page.click('button:has-text("Выйти")')
    await expect(page).toHaveURL('/login')

    await page.goto('/requests')
    await expect(page).toHaveURL('/login')
  })

  test('Публичный SSR-портал, SEO и 404 для несуществующей статьи', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveTitle(/WorkFlow/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /http:\/\/localhost:3000\//)

    const response = await page.goto('/articles/non-existent-slug')
    expect(response?.status()).toBe(404)
  })
})

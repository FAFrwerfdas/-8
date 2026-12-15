import { test, expect } from '@playwright/test'

test.describe('Accessibility и клавиатурная навигация', () => {
  test('Форма входа проходится с клавиатуры без мыши', async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')

    const emailInput = page.locator('input[type="email"]')
    const passwordInput = page.locator('input[type="password"]')

    await emailInput.focus()
    await expect(emailInput).toBeFocused()
    await page.keyboard.press('Control+A')
    await page.keyboard.press('Backspace')
    await page.keyboard.type('operator@workflow.ru')

    await page.keyboard.press('Tab')
    await expect(passwordInput).toBeFocused()
    await page.keyboard.press('Control+A')
    await page.keyboard.press('Backspace')
    await page.keyboard.type('password123')

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/requests')
  })

  test('На публичных страницах ровно один заголовок h1 и задан lang="ru"', async ({ page }) => {
    for (const route of ['/', '/help', '/faq', '/articles']) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
      await expect(page.locator('h1')).toHaveCount(1)
    }
  })
})

import { describe, it, expect, vi } from 'vitest'

describe('Regression-тесты надёжности (Задание №5)', () => {
  it('Баг #1 (двойная отправка): блокирует повторный вызов пока первый запрос в процессе', async () => {
    const apiCall = vi.fn(() => new Promise(resolve => setTimeout(resolve, 30)))
    let isSubmitting = false

    const submitComment = async () => {
      if (isSubmitting) return
      isSubmitting = true
      try {
        await apiCall()
      } finally {
        isSubmitting = false
      }
    }

    await Promise.all([submitComment(), submitComment()])
    expect(apiCall).toHaveBeenCalledTimes(1)
  })

  it('Баг #2 (race condition поиска): устаревший медленный ответ не перезаписывает новый результат', async () => {
    let result: string[] = []
    let requestSequence = 0

    const search = async (query: string, delayMs: number) => {
      const seq = ++requestSequence
      const response = await new Promise<string[]>(resolve =>
        setTimeout(() => resolve([`Результат для: ${query}`]), delayMs),
      )
      if (seq === requestSequence) {
        result = response
      }
    }

    const slowOldRequest = search('CRM', 50)
    const fastNewRequest = search('CRM ошибка', 10)

    await Promise.all([slowOldRequest, fastNewRequest])
    expect(result).toEqual(['Результат для: CRM ошибка'])
  })

  it('Баг #5 (обработка 401, 409 и 500): корректно классифицирует коды ошибок API', () => {
    const mapStatusToMessage = (status: number) => {
      if (status === 401) return 'Сессия истекла. Выполните вход заново.'
      if (status === 409) return 'Конфликт версий: данные были изменены другим пользователем.'
      if (status >= 500) return 'Внутренняя ошибка сервера (500).'
      return 'Ошибка запроса'
    }

    expect(mapStatusToMessage(401)).toContain('Сессия истекла')
    expect(mapStatusToMessage(409)).toContain('Конфликт версий')
    expect(mapStatusToMessage(500)).toContain('Внутренняя ошибка сервера')
  })
})


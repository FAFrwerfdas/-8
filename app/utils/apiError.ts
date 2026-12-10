import type { ApiErrorShape } from '../../shared/types/domain'

export async function handleApiError(err: unknown): Promise<string> {
  const e = err as ApiErrorShape
  const status = e?.statusCode || e?.response?.status
  if (status === 401) {
    const user = useState('auth_user')
    const initialized = useState('auth_initialized')
    user.value = null
    initialized.value = false
    clearNuxtData()
    await navigateTo('/login', { replace: true })
    return 'Сессия истекла. Выполните вход заново.'
  }
  if (status === 409) {
    return 'Конфликт версий: данные были изменены другим пользователем. Страница обновлена.'
  }
    if (status !== undefined && status >= 500) {
    return 'Внутренняя ошибка сервера (500). Повторите попытку позже.'
  }

  return e?.data?.statusMessage || 'Не удалось выполнить операцию'
}

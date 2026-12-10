import type { SessionUser } from '../../shared/types/domain'
import { authApi } from '../features/auth/api'

export const useAuth = () => {
  const user = useState<SessionUser | null>('auth_user', () => null)
  const initialized = useState<boolean>('auth_initialized', () => false)

  const fetchMe = async (force = false) => {
    if (initialized.value && !force && user.value) return user.value
    const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
    const data = await authApi.getMe(headers)
    user.value = data.user
    initialized.value = true
    return data.user
  }

  const login = async (email: string, password: string) => {
    const data = await authApi.login(email, password)
    user.value = data.user
    initialized.value = true
    return data.user
  }

  const logout = async () => {
    await authApi.logout()
    user.value = null
    initialized.value = false
    clearNuxtData()
    await navigateTo('/login', { replace: true })
  }

  return { user, fetchMe, login, logout }
}

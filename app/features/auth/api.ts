import type { SessionUser } from '../../../shared/types/domain'

export const authApi = {
  getMe(headers?: Record<string, string>) {
    return $fetch<{ user: SessionUser | null }>('/api/auth/me', { headers })
  },
  login(email: string, password: string) {
    return $fetch<{ user: SessionUser }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
  },
  logout() {
    return $fetch('/api/auth/logout', { method: 'POST' })
  },
}

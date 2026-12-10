import type { UserItem } from '../../../shared/types/domain'

export const usersApi = {
  list() {
    return $fetch<UserItem[]>('/api/users')
  },
  update(id: number, payload: { role?: string; isActive?: boolean }) {
    return $fetch<UserItem>(`/api/users/${id}`, {
      method: 'PATCH',
      body: payload,
    })
  },
}

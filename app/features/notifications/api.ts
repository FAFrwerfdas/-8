import type { NotificationItem } from '../../../shared/types/domain'

export const notificationsApi = {
  list() {
    return $fetch<NotificationItem[]>('/api/notifications')
  },
  markAllRead() {
    return $fetch<{ ok: boolean }>('/api/notifications/read', {
      method: 'POST',
    })
  },
}

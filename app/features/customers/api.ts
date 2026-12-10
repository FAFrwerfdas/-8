export interface NotificationDto {
  id: number
  userId: number
  title: string
  message: string
  read: boolean
  createdAt: string
}

export const notificationsApi = {
  list() {
    return $fetch<NotificationDto[]>('/api/notifications')
  },
}

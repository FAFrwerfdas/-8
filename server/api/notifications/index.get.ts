import { requireUser } from '../../utils/session'
import { notificationsService } from '../../services/notifications.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  return await notificationsService.listForUser(user.id)
})

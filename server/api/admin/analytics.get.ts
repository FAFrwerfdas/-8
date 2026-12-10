import { requireUser } from '../../utils/session'
import { analyticsService } from '../../services/analytics.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  if (user.role !== 'Admin' && user.role !== 'Operator') {
    throw createError({ statusCode: 403, statusMessage: 'Доступно только администраторам и операторам' })
  }
  return await analyticsService.getSummary()
})

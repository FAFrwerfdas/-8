import { requireUser } from '../../utils/session'
import { slaService } from '../../services/sla.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  if (user.role === 'Client') {
    throw createError({ statusCode: 403, statusMessage: 'Нет доступа' })
  }
  return await slaService.listPolicies()
})

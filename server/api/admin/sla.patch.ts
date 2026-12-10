import { requireUser } from '../../utils/session'
import { updateSlaPolicySchema } from '../../../shared/utils/validation'
import { slaService } from '../../services/sla.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  if (user.role !== 'Admin') {
    throw createError({ statusCode: 403, statusMessage: 'Доступно только администратору' })
  }

  const body = await readBody(event)
  const parsed = updateSlaPolicySchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Некорректные параметры SLA',
    })
  }

  return await slaService.updatePolicy(
    parsed.data.priority,
    parsed.data.responseMinutes,
    parsed.data.resolutionHours,
  )
})

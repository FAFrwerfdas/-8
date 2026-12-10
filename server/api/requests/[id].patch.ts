import { requireUser } from '../../utils/session'
import { updateRequestSchema } from '../../../shared/utils/validation'
import { requestsService } from '../../services/requests.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID заявки' })
  }

  const body = await readBody(event)
  const parsed = updateRequestSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации',
    })
  }

  return await requestsService.update(user, id, parsed.data)
})

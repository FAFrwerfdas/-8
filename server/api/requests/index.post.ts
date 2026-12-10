import { requireUser } from '../../utils/session'
import { createRequestSchema } from '../../../shared/utils/validation'
import { requestsService } from '../../services/requests.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const body = await readBody(event)
  const parsed = createRequestSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации',
    })
  }

  const created = await requestsService.create(user, parsed.data)
  setResponseStatus(event, 201)
  return created
})

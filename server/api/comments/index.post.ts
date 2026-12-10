import { eq } from 'drizzle-orm'
import { comments, requests } from '../../db/schema'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'
import { createCommentSchema } from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const body = await readBody(event)
  const parsed = createCommentSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации',
    })
  }

  const request = await db.query.requests.findFirst({
    where: eq(requests.id, parsed.data.requestId),
  })

  if (!request) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  if (user.role === 'Client' && request.customerId !== user.customerId) {
    throw createError({ statusCode: 403, statusMessage: 'Нет доступа к чужой заявке' })
  }

  // Client не может создавать внутренние заметки
  const isInternal = user.role === 'Client' ? false : parsed.data.isInternal

  const [created] = await db
    .insert(comments)
    .values({
      requestId: parsed.data.requestId,
      authorId: user.id,
      content: parsed.data.content,
      isInternal,
    })
    .returning()

  setResponseStatus(event, 201)
  return created
})

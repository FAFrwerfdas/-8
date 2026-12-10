import { and, asc, eq } from 'drizzle-orm'
import { comments } from '../../db/schema'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'
import { requestsService } from '../../services/requests.service'
import { attachmentsService } from '../../services/attachments.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID заявки' })
  }

  const request = await requestsService.getByIdForUser(user, id)

  const commentConditions = [eq(comments.requestId, id)]
  if (user.role === 'Client') {
    commentConditions.push(eq(comments.isInternal, false))
  }

  const requestComments = await db.query.comments.findMany({
    where: and(...commentConditions),
    orderBy: [asc(comments.createdAt)],
  })

  const requestAttachments = await attachmentsService.listByRequest(user, id)

  return {
    request,
    comments: requestComments,
    attachments: requestAttachments,
  }
})

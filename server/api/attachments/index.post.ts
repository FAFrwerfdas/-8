import { requireUser } from '../../utils/session'
import { attachmentsService } from '../../services/attachments.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const body = await readBody<{
    requestId: number
    fileName: string
    mimeType: string
    sizeBytes: number
    contentBase64: string
  }>(event)

  if (!body?.requestId || !body?.fileName || !body?.contentBase64) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные данные файла' })
  }

  const created = await attachmentsService.upload(user, body)
  setResponseStatus(event, 201)
  return created
})

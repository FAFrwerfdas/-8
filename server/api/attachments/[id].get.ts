import { requireUser } from '../../utils/session'
import { attachmentsService } from '../../services/attachments.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID файла' })
  }

  const file = await attachmentsService.getFileForDownload(user, id)
  const buffer = Buffer.from(file.contentBase64, 'base64')
  setHeader(event, 'Content-Type', file.mimeType)
  setHeader(event, 'Content-Disposition', `attachment; filename="${encodeURIComponent(file.fileName)}"`)
  return buffer
})

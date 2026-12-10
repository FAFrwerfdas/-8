import { asc, eq } from 'drizzle-orm'
import { attachments } from '../db/schema'
import { db } from '../utils/db'
import { validateAttachmentMeta, type SessionUser } from '../../shared/types/domain'
import { requestsService } from './requests.service'

export const attachmentsService = {
  async listByRequest(user: SessionUser, requestId: number) {
    await requestsService.getByIdForUser(user, requestId)
    return await db.query.attachments.findMany({
      where: eq(attachments.requestId, requestId),
      columns: {
        id: true,
        requestId: true,
        uploaderId: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
      },
      orderBy: [asc(attachments.createdAt)],
    })
  },

  async upload(
    user: SessionUser,
    input: {
      requestId: number
      fileName: string
      mimeType: string
      sizeBytes: number
      contentBase64: string
    },
  ) {
    await requestsService.getByIdForUser(user, input.requestId)

    const existing = await db.query.attachments.findMany({
      where: eq(attachments.requestId, input.requestId),
      columns: { id: true },
    })

    const validationError = validateAttachmentMeta(
      { size: input.sizeBytes, type: input.mimeType },
      existing.length,
    )
    if (validationError) {
      throw createError({ statusCode: 422, statusMessage: validationError })
    }

    const [created] = await db
      .insert(attachments)
      .values({
        requestId: input.requestId,
        uploaderId: user.id,
        fileName: input.fileName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        contentBase64: input.contentBase64,
      })
      .returning({
        id: attachments.id,
        requestId: attachments.requestId,
        uploaderId: attachments.uploaderId,
        fileName: attachments.fileName,
        mimeType: attachments.mimeType,
        sizeBytes: attachments.sizeBytes,
        createdAt: attachments.createdAt,
      })

    return created
  },

  async getFileForDownload(user: SessionUser, attachmentId: number) {
    const item = await db.query.attachments.findFirst({
      where: eq(attachments.id, attachmentId),
    })
    if (!item) {
      throw createError({ statusCode: 404, statusMessage: 'Файл не найден' })
    }
    await requestsService.getByIdForUser(user, item.requestId)
    return item
  },
}

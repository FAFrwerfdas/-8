import type { AttachmentItem } from '../../../shared/types/domain'

export const attachmentsApi = {
  upload(payload: {
    requestId: number
    fileName: string
    mimeType: string
    sizeBytes: number
    contentBase64: string
  }) {
    return $fetch<AttachmentItem>('/api/attachments', {
      method: 'POST',
      body: payload,
    })
  },
  downloadUrl(attachmentId: number) {
    return `/api/attachments/${attachmentId}`
  },
}

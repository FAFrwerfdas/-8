import type { CommentItem } from '../../../shared/types/domain'

export const commentsApi = {
  create(payload: { requestId: number; content: string; isInternal: boolean }) {
    return $fetch<CommentItem>('/api/comments', {
      method: 'POST',
      body: payload,
    })
  },
}

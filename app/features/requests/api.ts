import type { RequestItem, CommentItem, AttachmentItem, RequestPriority } from '../../../shared/types/domain'

export const requestsApi = {
  list(params?: { q?: string }, signal?: AbortSignal) {
    return $fetch<RequestItem[]>('/api/requests', {
      query: params?.q ? { q: params.q } : undefined,
      signal,
    })
  },
  getById(id: number | string) {
    return $fetch<{ request: RequestItem; comments: CommentItem[]; attachments: AttachmentItem[] }>(`/api/requests/${id}`)
  },
  create(payload: {
    title: string
    description: string
    priority: RequestPriority
    categoryId: number | null
    customerId: number | null
  }) {
    return $fetch<{ id: number }>('/api/requests', {
      method: 'POST',
      body: payload,
    })
  },
  update(id: number | string, payload: Record<string, unknown>) {
    return $fetch<RequestItem>(`/api/requests/${id}`, {
      method: 'PATCH',
      body: payload,
    })
  },
}

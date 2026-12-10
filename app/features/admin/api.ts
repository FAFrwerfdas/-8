import type { RequestPriority, RequestStatus, SlaPolicyItem } from '../../../shared/types/domain'

export interface AnalyticsSummary {
  totalRequests: number
  byStatus: Record<RequestStatus, number>
  sla: {
    withinSla: number
    approachingSla: number
    overdueSla: number
  }
  workload: Array<{
    userId: number
    fullName: string
    role: string
    activeCount: number
    escalatedCount: number
  }>
}

export const adminApi = {
  getSlaPolicies() {
    return $fetch<SlaPolicyItem[]>('/api/admin/sla')
  },
  updateSlaPolicy(payload: { priority: RequestPriority; responseMinutes: number; resolutionHours: number }) {
    return $fetch<SlaPolicyItem>('/api/admin/sla', {
      method: 'PATCH',
      body: payload,
    })
  },
  getAnalytics() {
    return $fetch<AnalyticsSummary>('/api/admin/analytics')
  },
}

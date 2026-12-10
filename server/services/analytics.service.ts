import { and, eq, ne } from 'drizzle-orm'
import { users } from '../db/schema'
import { db } from '../utils/db'
import type { RequestStatus } from '../../shared/types/domain'

export const analyticsService = {
  async getSummary() {
    const allRequests = await db.query.requests.findMany()
    const activeStaff = await db.query.users.findMany({
      where: and(eq(users.isActive, true), ne(users.role, 'Client')),
    })

    const byStatus: Record<RequestStatus, number> = {
      new: 0,
      assigned: 0,
      in_progress: 0,
      waiting_client: 0,
      escalated: 0,
      resolved: 0,
      closed: 0,
    }

    let withinSla = 0
    let approachingSla = 0
    let overdueSla = 0

    const now = Date.now()
    const twoHoursMs = 2 * 60 * 60 * 1000

    for (const req of allRequests) {
      byStatus[req.status] = (byStatus[req.status] || 0) + 1

      if (req.slaDueAt) {
        const dueMs = new Date(req.slaDueAt).getTime()
        const isClosedOrResolved = req.status === 'resolved' || req.status === 'closed'
        if (!isClosedOrResolved && dueMs < now) {
          overdueSla++
        } else if (!isClosedOrResolved && dueMs - now <= twoHoursMs) {
          approachingSla++
        } else {
          withinSla++
        }
      } else {
        withinSla++
      }
    }

    const workload = activeStaff.map((staff) => {
      const assigned = allRequests.filter(
        r => r.assigneeId === staff.id && r.status !== 'resolved' && r.status !== 'closed',
      )
      return {
        userId: staff.id,
        fullName: staff.fullName,
        role: staff.role,
        activeCount: assigned.length,
        escalatedCount: assigned.filter(r => r.status === 'escalated').length,
      }
    })

    return {
      totalRequests: allRequests.length,
      byStatus,
      sla: {
        withinSla,
        approachingSla,
        overdueSla,
      },
      workload,
    }
  },
}

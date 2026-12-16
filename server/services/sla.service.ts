import { asc, eq } from 'drizzle-orm'
import { slaPolicies } from '../db/schema'
import { db } from '../utils/db'
import type { RequestPriority } from '../../shared/types/domain'

const DEFAULT_SLA: Record<RequestPriority, { responseMinutes: number; resolutionHours: number }> = {
  critical: { responseMinutes: 15, resolutionHours: 4 },
  high: { responseMinutes: 30, resolutionHours: 8 },
  normal: { responseMinutes: 120, resolutionHours: 24 },
  low: { responseMinutes: 240, resolutionHours: 72 },
}

export const slaService = {
  async listPolicies() {
    let rows = await db.query.slaPolicies.findMany({
      orderBy: [asc(slaPolicies.id)],
    })

    if (!rows.length) {
      await db.insert(slaPolicies).values([
        { priority: 'critical', responseMinutes: 15, resolutionHours: 4 },
        { priority: 'high', responseMinutes: 30, resolutionHours: 8 },
        { priority: 'normal', responseMinutes: 120, resolutionHours: 24 },
        { priority: 'low', responseMinutes: 240, resolutionHours: 72 },
      ])
      rows = await db.query.slaPolicies.findMany({
        orderBy: [asc(slaPolicies.id)],
      })
    }

    return rows
  },

  async calculateDueAt(priority: RequestPriority, baseDate = new Date()): Promise<Date> {
    const policy = await db.query.slaPolicies.findFirst({
      where: eq(slaPolicies.priority, priority),
    })
    const hours = policy?.resolutionHours ?? DEFAULT_SLA[priority].resolutionHours
    return new Date(baseDate.getTime() + hours * 60 * 60 * 1000)
  },

  async updatePolicy(priority: RequestPriority, responseMinutes: number, resolutionHours: number) {
    const existing = await db.query.slaPolicies.findFirst({
      where: eq(slaPolicies.priority, priority),
    })

    if (existing) {
      const [updated] = await db
        .update(slaPolicies)
        .set({ responseMinutes, resolutionHours, updatedAt: new Date() })
        .where(eq(slaPolicies.priority, priority))
        .returning()
      return updated
    }

    const [created] = await db
      .insert(slaPolicies)
      .values({ priority, responseMinutes, resolutionHours })
      .returning()
    return created
  },
}

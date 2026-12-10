import { and, desc, eq } from 'drizzle-orm'
import { notifications } from '../db/schema'
import { db } from '../utils/db'

export const notificationsService = {
  async notify(params: {
    userId: number
    requestId?: number | null
    type: 'assignment' | 'escalation' | 'sla_warning'
    title: string
    message: string
  }) {
    const [created] = await db
      .insert(notifications)
      .values({
        userId: params.userId,
        requestId: params.requestId ?? null,
        type: params.type,
        title: params.title,
        message: params.message,
        isRead: false,
      })
      .returning()
    return created
  },

  async listForUser(userId: number) {
    return await db.query.notifications.findMany({
      where: eq(notifications.userId, userId),
      orderBy: [desc(notifications.createdAt)],
      limit: 30,
    })
  },

  async markAllRead(userId: number) {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
    return { ok: true }
  },
}

import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm'
import { requests, users } from '../db/schema'
import { db } from '../utils/db'
import {
  canTransitionStatus,
  type RequestPriority,
  type RequestStatus,
  type SessionUser,
} from '../../shared/types/domain'
import { notificationsService } from './notifications.service'
import { slaService } from './sla.service'

export const requestsService = {
  async listForUser(user: SessionUser, searchQuery?: string) {
    const conditions = []

    if (user.role === 'Client') {
      if (!user.customerId) return []
      conditions.push(eq(requests.customerId, user.customerId))
    }

    if (searchQuery?.trim()) {
      const q = `%${searchQuery.trim()}%`
      conditions.push(or(ilike(requests.title, q), ilike(requests.description, q)))
    }

    return await db.query.requests.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      orderBy: [desc(requests.createdAt)],
    })
  },

  async getByIdForUser(user: SessionUser, id: number) {
    const request = await db.query.requests.findFirst({
      where: eq(requests.id, id),
    })

    if (!request) {
      throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
    }

    if (user.role === 'Client' && request.customerId !== user.customerId) {
      throw createError({ statusCode: 403, statusMessage: 'Нет доступа к чужой заявке' })
    }

    return request
  },

  async create(
    user: SessionUser,
    input: {
      title: string
      description: string
      priority: RequestPriority
      categoryId: number
      customerId?: number
    },
  ) {
    const targetCustomerId = user.role === 'Client' ? user.customerId : input.customerId
    if (!targetCustomerId) {
      throw createError({ statusCode: 400, statusMessage: 'Не указана организация-клиент' })
    }

    const slaDueAt = await slaService.calculateDueAt(input.priority)

    const [created] = await db
      .insert(requests)
      .values({
        title: input.title,
        description: input.description,
        priority: input.priority,
        categoryId: input.categoryId,
        customerId: targetCustomerId,
        authorId: user.id,
        status: 'new',
        slaDueAt,
      })
      .returning()

    if (created && slaDueAt.getTime() - Date.now() <= 2 * 60 * 60 * 1000) {
      const operators = await db.query.users.findMany({
        where: and(inArray(users.role, ['Operator', 'Admin']), eq(users.isActive, true)),
      })
      for (const op of operators) {
        await notificationsService.notify({
          userId: op.id,
          requestId: created.id,
          type: 'sla_warning',
          title: `Приближается дедлайн SLA #${created.id}`,
          message: `Заявка «${created.title}» имеет жёсткий SLA (< 2 ч)`,
        })
      }
    }

    return created
  },

  async update(
    user: SessionUser,
    id: number,
    patch: {
      title?: string
      description?: string
      status?: RequestStatus
      priority?: RequestPriority
      assigneeId?: number | null
      escalationReason?: string
      expectedUpdatedAt?: string
    },
  ) {
    const existing = await this.getByIdForUser(user, id)

    if (
      patch.expectedUpdatedAt &&
      new Date(existing.updatedAt).toISOString() !== patch.expectedUpdatedAt
    ) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Конфликт изменений: заявка уже была обновлена другим пользователем',
      })
    }

    if (user.role === 'Client') {
      if (patch.assigneeId !== undefined) {
        throw createError({ statusCode: 403, statusMessage: 'Клиент не может назначать исполнителя' })
      }
      if (patch.status && patch.status !== 'closed') {
        throw createError({ statusCode: 403, statusMessage: 'Клиент может только закрыть заявку' })
      }
    }

    if (patch.status && !canTransitionStatus(existing.status, patch.status)) {
      throw createError({
        statusCode: 422,
        statusMessage: `Недопустимый переход статуса: ${existing.status} -> ${patch.status}`,
      })
    }

    if (patch.status === 'escalated' && (!patch.escalationReason || patch.escalationReason.trim().length < 5)) {
      throw createError({
        statusCode: 422,
        statusMessage: 'При переводе в статус «Эскалирована» укажите причину (минимум 5 символов)',
      })
    }

    if (patch.assigneeId !== undefined && patch.assigneeId !== null) {
      const assignee = await db.query.users.findFirst({
        where: eq(users.id, patch.assigneeId),
      })

      if (!assignee) {
        throw createError({ statusCode: 404, statusMessage: 'Исполнитель не найден' })
      }
      if (!assignee.isActive) {
        throw createError({
          statusCode: 422,
          statusMessage: 'Нельзя назначить деактивированного пользователя исполнителем',
        })
      }
      if (assignee.role === 'Client') {
        throw createError({
          statusCode: 422,
          statusMessage: 'Клиент не может быть исполнителем заявки',
        })
      }

      await notificationsService.notify({
        userId: assignee.id,
        requestId: existing.id,
        type: 'assignment',
        title: `Назначена заявка #${existing.id}`,
        message: `Вам назначено обращение «${existing.title}»`,
      })
    }

    const nextSlaDueAt = patch.priority
      ? await slaService.calculateDueAt(patch.priority, new Date(existing.createdAt))
      : undefined

    const { expectedUpdatedAt: _ignored, ...dbPatch } = patch

    const [updated] = await db
      .update(requests)
      .set({
        ...dbPatch,
        ...(nextSlaDueAt ? { slaDueAt: nextSlaDueAt } : {}),
        updatedAt: new Date(),
      })
      .where(eq(requests.id, id))
      .returning()

    if (patch.status === 'escalated' && updated) {
      const staff = await db.query.users.findMany({
        where: and(inArray(users.role, ['Admin', 'Operator']), eq(users.isActive, true)),
      })
      const recipientIds = new Set<number>(staff.map(s => s.id))
      if (updated.assigneeId) recipientIds.add(updated.assigneeId)

      for (const recipientId of recipientIds) {
        await notificationsService.notify({
          userId: recipientId,
          requestId: updated.id,
          type: 'escalation',
          title: `Эскалация заявки #${updated.id}`,
          message: `Причина: ${patch.escalationReason}`,
        })
      }
    }

    return updated
  },
}

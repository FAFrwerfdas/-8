import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { users } from '../../db/schema'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'

const adminUpdateUserSchema = z.object({
  role: z.enum(['Client', 'Operator', 'Agent', 'Admin']).optional(),
  isActive: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  requireUser(event, ['Admin'])

  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID пользователя' })
  }

  const body = await readBody(event)
  const parsed = adminUpdateUserSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные данные' })
  }

  const [updated] = await db
    .update(users)
    .set(parsed.data)
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      isActive: users.isActive,
      customerId: users.customerId,
    })

  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Пользователь не найден' })
  }

  return updated
})

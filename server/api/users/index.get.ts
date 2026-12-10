import { users } from '../../db/schema'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const currentUser = requireUser(event)

  if (currentUser.role === 'Client') {
    throw createError({ statusCode: 403, statusMessage: 'Доступ запрещён' })
  }

  return await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      isActive: users.isActive,
      customerId: users.customerId,
    })
    .from(users)
})

import { eq } from 'drizzle-orm'
import { customers } from '../../db/schema'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)

  if (user.role === 'Client') {
    if (!user.customerId) return []
    return await db.query.customers.findMany({
      where: eq(customers.id, user.customerId),
    })
  }

  return await db.query.customers.findMany()
})

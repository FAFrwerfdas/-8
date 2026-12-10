import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'

export default defineEventHandler(async (event) => {
  requireUser(event)
  return await db.query.categories.findMany()
})

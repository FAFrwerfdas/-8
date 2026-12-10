import { requireUser } from '../../utils/session'
import { requestsService } from '../../services/requests.service'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q : undefined
  return await requestsService.listForUser(user, q)
})

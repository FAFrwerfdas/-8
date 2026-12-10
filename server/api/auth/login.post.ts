import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { users } from '../../db/schema'
import { db } from '../../utils/db'
import { setUserSession } from '../../utils/session'
import { loginSchema } from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = loginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации',
    })
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email),
  })

  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    throw createError({ statusCode: 401, statusMessage: 'Неверный email или пароль' })
  }

  if (!user.isActive) {
    throw createError({ statusCode: 403, statusMessage: 'Учётная запись деактивирована' })
  }

  const sessionUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    customerId: user.customerId,
  }

  await setUserSession(event, sessionUser)
  return { user: sessionUser }
})

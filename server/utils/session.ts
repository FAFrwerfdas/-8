import { SignJWT, jwtVerify } from 'jose'
import type { H3Event } from 'h3'
import type { SessionUser, UserRole } from '../../shared/types/domain'

const COOKIE_NAME = 'wf_session'

function getSecretKey() {
  const secret = process.env.SESSION_SECRET || 'fallback_secret_key_minimum_32_chars_long'
  return new TextEncoder().encode(secret)
}

export async function setUserSession(event: H3Event, user: SessionUser) {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(getSecretKey())

  setCookie(event, COOKIE_NAME, token, {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
})

}

export function clearUserSession(event: H3Event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export async function getUserFromCookie(event: H3Event): Promise<SessionUser | null> {
  const token = getCookie(event, COOKIE_NAME)
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    return payload as unknown as SessionUser
  } catch {
    return null
  }
}

export function requireUser(event: H3Event, allowedRoles?: UserRole[]): SessionUser {
  const user = event.context.user as SessionUser | null
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Требуется авторизация' })
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Недостаточно прав для выполнения операции' })
  }
  return user
}
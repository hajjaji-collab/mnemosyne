// Stateless two-step confirmation for MCP writes: token = expiry.HMAC(text|author|expiry).
import { createHmac, timingSafeEqual } from 'node:crypto'

export const CONFIRM_TTL_MS = 5 * 60_000

function sign(secret: string, text: string, author: string | undefined, expiry: number): string {
  return createHmac('sha256', secret).update(`${text}|${author ?? ''}|${expiry}`).digest('base64url')
}

export function createConfirmToken(secret: string, text: string, author: string | undefined, now = Date.now()): string {
  const expiry = now + CONFIRM_TTL_MS
  return `${expiry}.${sign(secret, text, author, expiry)}`
}

/** True only for an unexpired token issued for exactly this text and author. */
export function verifyConfirmToken(
  secret: string,
  token: string,
  text: string,
  author: string | undefined,
  now = Date.now(),
): boolean {
  const [rawExpiry, mac] = token.split('.')
  const expiry = Number(rawExpiry)
  if (!mac || !Number.isFinite(expiry) || expiry < now) return false
  const expected = Buffer.from(sign(secret, text, author, expiry))
  const given = Buffer.from(mac)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

/** Constant-time check of "Authorization: Bearer <token>". */
export function hasWriteToken(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || !authorization?.startsWith('Bearer ')) return false
  const a = Buffer.from(authorization.slice(7).trim())
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

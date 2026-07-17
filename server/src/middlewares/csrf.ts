import crypto from 'node:crypto'
import type { Request, Response, NextFunction } from 'express'

const CSRF_COOKIE = 'csrftoken'
const CSRF_HEADER = 'x-csrftoken'
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/** Miroir de @ensure_csrf_cookie Django — monté uniquement sur GET /auth/me/. */
export function ensureCsrfCookie(req: Request, res: Response, next: NextFunction) {
  if (!req.cookies?.[CSRF_COOKIE]) {
    const token = crypto.randomBytes(32).toString('hex')
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false,
      sameSite: 'lax',
      secure: false,
      path: '/',
    })
  }
  next()
}

/** Double-submit cookie : compare le cookie csrftoken au header X-CSRFToken sur toute requête mutante. */
export function verifyCsrf(req: Request, res: Response, next: NextFunction) {
  if (!MUTATING.has(req.method)) return next()

  const cookieToken = req.cookies?.[CSRF_COOKIE]
  const headerToken = req.get(CSRF_HEADER)

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ detail: 'Échec de la vérification CSRF. La requête a été interrompue.' })
  }

  next()
}

import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../prisma'

/**
 * Recharge l'utilisateur en base à chaque requête protégée (comme
 * SessionAuthentication de DRF qui recharge request.user à chaque appel),
 * plutôt que de faire confiance à un flag mis en cache dans la session.
 */
export async function requireStaff(req: Request, res: Response, next: NextFunction) {
  const userId = req.session.userId
  if (!userId) {
    return res.status(403).json({ detail: 'Authentification requise.' })
  }

  const user = await prisma.authUser.findUnique({ where: { id: userId } })
  if (!user || !user.is_active || !user.is_staff) {
    return res.status(403).json({ detail: 'Authentification requise.' })
  }

  req.currentUser = user
  next()
}

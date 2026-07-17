import 'express-session'
import type { AuthUser } from '@prisma/client'

declare module 'express-session' {
  interface SessionData {
    userId?: number
  }
}

declare global {
  namespace Express {
    interface Request {
      currentUser?: AuthUser
    }
  }
}

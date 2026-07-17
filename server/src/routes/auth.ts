import { Router } from 'express'
import { prisma } from '../prisma'
import { verifyDjangoPassword } from '../lib/djangoPassword'
import { ensureCsrfCookie } from '../middlewares/csrf'

const router = Router()

function fullName(user: { first_name: string; last_name: string }) {
  return `${user.first_name} ${user.last_name}`.trim()
}

router.post('/auth/login/', async (req, res) => {
  const { username, password } = req.body ?? {}

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ detail: 'Identifiants invalides.' })
  }

  const user = await prisma.authUser.findUnique({ where: { username } })

  if (!user || !user.is_active || !verifyDjangoPassword(password, user.password)) {
    return res.status(400).json({ detail: 'Identifiants invalides.' })
  }

  if (!user.is_staff) {
    return res.status(403).json({ detail: "Ce compte n'a pas accès à l'espace organisateur." })
  }

  req.session.userId = user.id

  res.json({ username: user.username, full_name: fullName(user), is_staff: user.is_staff })
})

router.post('/auth/logout/', (req, res) => {
  req.session.destroy(() => {
    res.status(204).end()
  })
})

router.get('/auth/me/', ensureCsrfCookie, async (req, res) => {
  const userId = req.session.userId
  if (!userId) return res.json({ authenticated: false })

  const user = await prisma.authUser.findUnique({ where: { id: userId } })
  if (!user || !user.is_active || !user.is_staff) return res.json({ authenticated: false })

  res.json({ authenticated: true, username: user.username, full_name: fullName(user), is_staff: user.is_staff })
})

export default router

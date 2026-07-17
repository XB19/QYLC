import { Router } from 'express'
import { prisma } from '../prisma'
import { requireStaff } from '../middlewares/auth'
import { buildPaginatedResponse, paginationOffset } from '../lib/pagination'
import { toContactMessageDetail, toContactMessageListItem } from '../lib/serializers'

const router = Router()

router.get('/admin/messages/', requireStaff, async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)

  const [count, unreadCount, results] = await Promise.all([
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { is_read: false } }),
    prisma.contactMessage.findMany({ orderBy: { created_at: 'desc' }, ...paginationOffset(page) }),
  ])

  res.json({
    ...buildPaginatedResponse(results.map(toContactMessageListItem), count, page),
    unread_count: unreadCount,
  })
})

router.get('/admin/messages/:id/', requireStaff, async (req, res) => {
  const message = await prisma.contactMessage.findUnique({ where: { id: BigInt(String(req.params.id)) } })
  if (!message) return res.status(404).json({ detail: 'Introuvable.' })
  res.json(toContactMessageDetail(message))
})

router.patch('/admin/messages/:id/mark-read/', requireStaff, async (req, res) => {
  const id = BigInt(String(req.params.id))
  const message = await prisma.contactMessage.findUnique({ where: { id } })
  if (!message) return res.status(404).json({ detail: 'Introuvable.' })

  const updated = message.is_read
    ? message
    : await prisma.contactMessage.update({ where: { id }, data: { is_read: true } })

  res.json(toContactMessageDetail(updated))
})

export default router

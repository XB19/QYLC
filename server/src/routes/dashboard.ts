import { Router } from 'express'
import { prisma } from '../prisma'
import { requireStaff } from '../middlewares/auth'
import { AXIS_CHOICES, CURRENT_EDITION } from '../constants'
import { toCandidatureListItem, toContactMessageListItem } from '../lib/serializers'

const router = Router()

router.get('/dashboard/', requireStaff, async (_req, res) => {
  const where = { edition: CURRENT_EDITION }

  const [total, recue, preselection, finaliste, laureat] = await Promise.all([
    prisma.candidature.count({ where }),
    prisma.candidature.count({ where: { ...where, status: 'recue' } }),
    prisma.candidature.count({ where: { ...where, status: 'preselection' } }),
    prisma.candidature.count({ where: { ...where, status: 'finaliste' } }),
    prisma.candidature.count({ where: { ...where, status: 'laureat' } }),
  ])

  const by_axis = await Promise.all(
    AXIS_CHOICES.map(async ([slug, label]) => ({
      axis_slug: slug,
      axis_label: label,
      count: await prisma.candidature.count({ where: { ...where, axis: slug } }),
    }))
  )

  const [unreadMessages, totalMessages, recentCandidatures, recentMessages] = await Promise.all([
    prisma.contactMessage.count({ where: { is_read: false } }),
    prisma.contactMessage.count(),
    prisma.candidature.findMany({ where, orderBy: { created_at: 'desc' }, take: 5 }),
    prisma.contactMessage.findMany({ orderBy: { created_at: 'desc' }, take: 5 }),
  ])

  res.json({
    stats: { total, recue, preselection, finaliste, laureat },
    by_axis,
    unread_messages: unreadMessages,
    total_messages: totalMessages,
    recent_candidatures: recentCandidatures.map(toCandidatureListItem),
    recent_messages: recentMessages.map(toContactMessageListItem),
  })
})

export default router

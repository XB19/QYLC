import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { requireStaff } from '../middlewares/auth'
import { buildPaginatedResponse, paginationOffset } from '../lib/pagination'
import { toCandidatureDetail, toCandidatureListItem } from '../lib/serializers'
import { uploadLaureatePhoto, relativeMediaPath } from '../middlewares/upload'
import { STATUS_CHOICES } from '../constants'

const router = Router()

router.get('/admin/candidatures/', requireStaff, async (req, res) => {
  const axis = typeof req.query.axis === 'string' ? req.query.axis : ''
  const status = typeof req.query.status === 'string' ? req.query.status : ''
  const q = typeof req.query.q === 'string' ? req.query.q : ''
  const page = Math.max(1, Number(req.query.page) || 1)

  const where = {
    ...(axis ? { axis } : {}),
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { project_title: { contains: q, mode: 'insensitive' as const } },
            { full_name: { contains: q, mode: 'insensitive' as const } },
            { email: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const [count, results] = await Promise.all([
    prisma.candidature.count({ where }),
    prisma.candidature.findMany({ where, orderBy: { created_at: 'desc' }, ...paginationOffset(page) }),
  ])

  res.json(buildPaginatedResponse(results.map(toCandidatureListItem), count, page))
})

router.get('/admin/candidatures/:id/', requireStaff, async (req, res) => {
  const candidature = await prisma.candidature.findUnique({ where: { id: BigInt(String(req.params.id)) } })
  if (!candidature) return res.status(404).json({ detail: 'Introuvable.' })
  res.json(toCandidatureDetail(candidature))
})

const statusValues = STATUS_CHOICES.map(([v]) => v) as [string, ...string[]]

const reviewSchema = z.object({
  status: z.enum(statusValues),
  rank: z.coerce.number().int().min(1).max(5).optional().nullable(),
})

router.patch('/admin/candidatures/:id/review/', requireStaff, uploadLaureatePhoto.single('photo'), async (req, res) => {
  const parsed = reviewSchema.safeParse({
    status: req.body.status,
    rank: req.body.rank === '' || req.body.rank === undefined ? null : req.body.rank,
  })

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'detail')
      fieldErrors[field] = [...(fieldErrors[field] ?? []), issue.message]
    }
    return res.status(400).json(fieldErrors)
  }

  const id = BigInt(String(req.params.id))
  const existing = await prisma.candidature.findUnique({ where: { id } })
  if (!existing) return res.status(404).json({ detail: 'Introuvable.' })

  const photo = req.file ? relativeMediaPath('laureats/photos', req.file.filename) : undefined

  const updated = await prisma.candidature.update({
    where: { id },
    data: {
      status: parsed.data.status,
      rank: parsed.data.rank,
      ...(photo ? { photo } : {}),
    },
  })

  res.json(toCandidatureDetail(updated))
})

export default router

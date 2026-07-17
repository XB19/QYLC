import { Router } from 'express'
import { prisma } from '../prisma'
import { AXIS_CHOICES, CURRENT_EDITION } from '../constants'
import { toLaureateWinner } from '../lib/serializers'

const router = Router()

router.get('/laureates/editions/', async (_req, res) => {
  const rows = await prisma.candidature.findMany({
    where: { status: 'laureat' },
    distinct: ['edition'],
    select: { edition: true },
  })

  const editions = new Set<number>(rows.map((r) => r.edition))
  editions.add(CURRENT_EDITION)

  const result = await Promise.all(
    [...editions].sort((a, b) => b - a).map(async (edition) => {
      const hasResults = await prisma.candidature.count({
        where: { status: 'laureat', rank: 1, edition },
      })
      return { edition, has_results: hasResults > 0 }
    })
  )

  res.json(result)
})

router.get('/laureates/:edition/', async (req, res) => {
  const edition = Number(req.params.edition)

  const winners = await Promise.all(
    AXIS_CHOICES.map(async ([slug]) => {
      const winner = await prisma.candidature.findFirst({
        where: { axis: slug, status: 'laureat', rank: 1, edition },
        orderBy: { created_at: 'desc' },
      })
      return { axis_slug: slug, winner: winner ? toLaureateWinner(winner) : null }
    })
  )

  res.json({
    edition,
    winners,
    results_announced: winners.some((w) => w.winner !== null),
  })
})

export default router

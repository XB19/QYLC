import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { toContactMessageDetail } from '../lib/serializers'

const router = Router()

const contactSchema = z.object({
  full_name: z.string().min(1, 'Ce champ est requis.').max(150),
  email: z.string().email('Adresse email invalide.'),
  subject: z.string().min(1, 'Ce champ est requis.').max(200),
  message: z.string().min(1, 'Ce champ est requis.'),
})

router.post('/contact/', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body)

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'detail')
      fieldErrors[field] = [...(fieldErrors[field] ?? []), issue.message]
    }
    return res.status(400).json(fieldErrors)
  }

  const message = await prisma.contactMessage.create({ data: { ...parsed.data, is_read: false } })
  res.status(201).json(toContactMessageDetail(message))
})

export default router

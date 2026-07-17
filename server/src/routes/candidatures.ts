import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { CURRENT_EDITION, AXIS_CHOICES, GENDER_CHOICES, ZONE_CHOICES, PARTICIPATION_CHOICES } from '../constants'
import { uploadCandidatureFile, relativeMediaPath } from '../middlewares/upload'
import { toCandidatureDetail } from '../lib/serializers'

const router = Router()

const axisValues = AXIS_CHOICES.map(([v]) => v) as [string, ...string[]]
const genderValues = GENDER_CHOICES.map(([v]) => v) as [string, ...string[]]
const zoneValues = ZONE_CHOICES.map(([v]) => v) as [string, ...string[]]
const participationValues = PARTICIPATION_CHOICES.map(([v]) => v) as [string, ...string[]]

const candidatureSchema = z.object({
  full_name: z.string().min(1, 'Ce champ est requis.').max(150),
  age: z.coerce.number().int().min(12, 'L\'âge minimum est 12 ans.').max(22, 'L\'âge maximum est 22 ans.'),
  gender: z.enum(genderValues, { message: 'Choix invalide.' }),
  phone: z.string().min(1, 'Ce champ est requis.').max(30),
  email: z.string().email('Adresse email invalide.'),
  city: z.string().min(1, 'Ce champ est requis.').max(120),
  zone: z.enum(zoneValues, { message: 'Choix invalide.' }),
  compassion_center: z.string().max(150).optional().default(''),
  project_title: z.string().min(1, 'Ce champ est requis.').max(200),
  axis: z.enum(axisValues, { message: 'Choix invalide.' }),
  participation_type: z.enum(participationValues).default('individuel'),
  team_members: z.string().optional().default(''),
  problem_statement: z.string().min(1, 'Ce champ est requis.'),
  proposed_solution: z.string().min(1, 'Ce champ est requis.'),
  beneficiaries_count: z.coerce.number().int().min(0, 'Ce nombre doit être positif.'),
  video_link: z.string().url('Lien invalide.'),
  accepts_rules: z
    .string()
    .transform((v) => v === 'true' || v === '1')
    .refine((v) => v === true, { message: 'Vous devez accepter le règlement pour soumettre votre candidature.' }),
})

router.post('/candidatures/', uploadCandidatureFile.single('project_file'), async (req, res) => {
  const parsed = candidatureSchema.safeParse(req.body)

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'detail')
      fieldErrors[field] = [...(fieldErrors[field] ?? []), issue.message]
    }
    return res.status(400).json(fieldErrors)
  }

  const data = parsed.data
  const projectFile = req.file ? relativeMediaPath('candidatures/dossiers', req.file.filename) : null

  const candidature = await prisma.candidature.create({
    data: {
      full_name: data.full_name,
      age: data.age,
      gender: data.gender,
      phone: data.phone,
      email: data.email,
      city: data.city,
      zone: data.zone,
      compassion_center: data.compassion_center,
      project_title: data.project_title,
      axis: data.axis,
      participation_type: data.participation_type,
      team_members: data.team_members,
      problem_statement: data.problem_statement,
      proposed_solution: data.proposed_solution,
      beneficiaries_count: data.beneficiaries_count,
      video_link: data.video_link,
      project_file: projectFile,
      accepts_rules: data.accepts_rules,
      status: 'recue',
      edition: CURRENT_EDITION,
    },
  })

  res.status(201).json(toCandidatureDetail(candidature))
})

export default router

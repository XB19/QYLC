import { supabase } from '../lib/supabase'
import { ApiError } from './client'
import {
  axisDisplay, genderDisplay, laureatePhotoUrl, participationTypeDisplay,
  rankDisplay, sanitizeFileName, signedDossierUrl, statusDisplay, zoneDisplay,
} from './display'
import type {
  CandidatureDetail, CandidatureFormData, CandidatureListItem, CandidatureStatus, Paginated,
} from './types'

const PAGE_SIZE = 15

// ---------------------------------------------------------------------
// Validation côté client — réplique les règles de l'ancien serializer
// (le trigger Postgres + les contraintes CHECK protègent côté serveur).
// ---------------------------------------------------------------------

function validateCandidature(data: CandidatureFormData): Record<string, string[]> {
  const errors: Record<string, string[]> = {}
  const required: [keyof CandidatureFormData, string][] = [
    ['full_name', 'Ce champ est requis.'], ['phone', 'Ce champ est requis.'],
    ['email', 'Ce champ est requis.'], ['city', 'Ce champ est requis.'],
    ['project_title', 'Ce champ est requis.'], ['problem_statement', 'Ce champ est requis.'],
    ['proposed_solution', 'Ce champ est requis.'], ['video_link', 'Ce champ est requis.'],
  ]
  for (const [field, msg] of required) {
    if (!String(data[field] ?? '').trim()) errors[field] = [msg]
  }
  if (data.age === '' || Number(data.age) < 12 || Number(data.age) > 22) {
    errors.age = ["L'âge doit être compris entre 12 et 22 ans."]
  }
  if (!data.gender) errors.gender = ['Ce champ est requis.']
  if (!data.zone) errors.zone = ['Ce champ est requis.']
  if (!data.axis) errors.axis = ['Ce champ est requis.']
  if (data.beneficiaries_count === '' || Number(data.beneficiaries_count) < 0) {
    errors.beneficiaries_count = ['Ce nombre doit être positif.']
  }
  if (data.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) {
    errors.email = ['Adresse email invalide.']
  }
  if (data.video_link && !/^https?:\/\/.+/.test(data.video_link)) {
    errors.video_link = ['Lien invalide.']
  }
  if (!data.accepts_rules) {
    errors.accepts_rules = ['Vous devez accepter le règlement pour soumettre votre candidature.']
  }
  return errors
}

export async function submitCandidature(data: CandidatureFormData) {
  const errors = validateCandidature(data)
  if (Object.keys(errors).length > 0) throw new ApiError(400, errors)

  let projectFile: string | null = null
  if (data.project_file) {
    const destPath = sanitizeFileName(data.project_file.name)
    const { error } = await supabase.storage
      .from('candidatures-dossiers')
      .upload(destPath, data.project_file, { contentType: 'application/pdf' })
    if (error) throw new ApiError(500, { detail: "Échec de l'envoi du fichier. Réessayez." })
    projectFile = destPath
  }

  const { error } = await supabase.from('candidatures').insert({
    full_name: data.full_name, age: Number(data.age), gender: data.gender,
    phone: data.phone, email: data.email, city: data.city, zone: data.zone,
    compassion_center: data.compassion_center, project_title: data.project_title,
    axis: data.axis, participation_type: data.participation_type,
    team_members: data.team_members, problem_statement: data.problem_statement,
    proposed_solution: data.proposed_solution, beneficiaries_count: Number(data.beneficiaries_count),
    video_link: data.video_link, project_file: projectFile, accepts_rules: data.accepts_rules,
  })
  if (error) throw new ApiError(500, { detail: 'Une erreur est survenue. Réessayez.' })
}

// ---------------------------------------------------------------------
// Espace organisateur
// ---------------------------------------------------------------------

function toListItem(row: any): CandidatureListItem {
  return {
    id: row.id,
    project_title: row.project_title,
    full_name: row.full_name,
    axis: row.axis,
    axis_display: axisDisplay(row.axis),
    edition: row.edition,
    status: row.status,
    status_display: statusDisplay(row.status),
    created_at: row.created_at,
  }
}

async function toDetail(row: any): Promise<CandidatureDetail> {
  return {
    ...row,
    gender_display: genderDisplay(row.gender),
    zone_display: zoneDisplay(row.zone),
    axis_display: axisDisplay(row.axis),
    participation_type_display: participationTypeDisplay(row.participation_type),
    status_display: statusDisplay(row.status),
    rank_display: rankDisplay(row.rank),
    project_file: await signedDossierUrl(row.project_file),
    photo: laureatePhotoUrl(row.photo),
  }
}

export interface CandidatureFilters {
  axis?: string
  status?: string
  q?: string
  page?: number
}

export async function fetchCandidatures(filters: CandidatureFilters): Promise<Paginated<CandidatureListItem>> {
  const page = filters.page || 1
  let query = supabase
    .from('candidatures')
    .select('id, project_title, full_name, axis, edition, status, created_at', { count: 'exact' })

  if (filters.axis) query = query.eq('axis', filters.axis)
  if (filters.status) query = query.eq('status', filters.status)
  if (filters.q) {
    const q = filters.q.replace(/[%,()]/g, ' ').trim()
    if (q) query = query.or(`project_title.ilike.%${q}%,full_name.ilike.%${q}%,email.ilike.%${q}%`)
  }

  const from = (page - 1) * PAGE_SIZE
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1)
  if (error) throw new ApiError(500, { detail: error.message })

  const total = count ?? 0
  const numPages = Math.ceil(total / PAGE_SIZE)
  return {
    count: total,
    next: page < numPages ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results: (data ?? []).map(toListItem),
  }
}

export async function fetchCandidatureDetail(pk: number): Promise<CandidatureDetail> {
  const { data, error } = await supabase.from('candidatures').select('*').eq('id', pk).single()
  if (error || !data) throw new ApiError(404, { detail: 'Introuvable.' })
  return toDetail(data)
}

export interface CandidatureReviewPayload {
  status: CandidatureStatus
  rank: number | ''
  photo: File | null
}

export async function reviewCandidature(pk: number, payload: CandidatureReviewPayload): Promise<CandidatureDetail> {
  let photoPath: string | null = null
  if (payload.photo) {
    const destPath = sanitizeFileName(payload.photo.name)
    const { error } = await supabase.storage
      .from('laureats-photos')
      .upload(destPath, payload.photo, { contentType: payload.photo.type || 'image/jpeg' })
    if (error) throw new ApiError(500, { detail: "Échec de l'envoi de la photo." })
    photoPath = destPath
  }

  const { data, error } = await supabase.rpc('review_candidature', {
    p_id: pk,
    p_status: payload.status,
    p_rank: payload.rank === '' ? null : payload.rank,
    p_photo: photoPath,
  })
  if (error) throw new ApiError(500, { detail: error.message })
  return toDetail(data)
}

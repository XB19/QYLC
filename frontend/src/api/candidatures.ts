import { api } from './client'
import type { CandidatureDetail, CandidatureFormData, CandidatureListItem, CandidatureStatus, Paginated } from './types'

function toFormData(data: CandidatureFormData): FormData {
  const fd = new FormData()
  fd.append('full_name', data.full_name)
  fd.append('age', String(data.age))
  fd.append('gender', data.gender)
  fd.append('phone', data.phone)
  fd.append('email', data.email)
  fd.append('city', data.city)
  fd.append('zone', data.zone)
  fd.append('compassion_center', data.compassion_center)
  fd.append('project_title', data.project_title)
  fd.append('axis', data.axis)
  fd.append('participation_type', data.participation_type)
  fd.append('team_members', data.team_members)
  fd.append('problem_statement', data.problem_statement)
  fd.append('proposed_solution', data.proposed_solution)
  fd.append('beneficiaries_count', String(data.beneficiaries_count))
  fd.append('video_link', data.video_link)
  if (data.project_file) fd.append('project_file', data.project_file)
  fd.append('accepts_rules', data.accepts_rules ? 'true' : 'false')
  return fd
}

export function submitCandidature(data: CandidatureFormData) {
  return api.post('/candidatures/', toFormData(data), true)
}

export interface CandidatureFilters {
  axis?: string
  status?: string
  q?: string
  page?: number
}

export function fetchCandidatures(filters: CandidatureFilters) {
  const params = new URLSearchParams()
  if (filters.axis) params.set('axis', filters.axis)
  if (filters.status) params.set('status', filters.status)
  if (filters.q) params.set('q', filters.q)
  if (filters.page) params.set('page', String(filters.page))
  const qs = params.toString()
  return api.get<Paginated<CandidatureListItem>>(`/admin/candidatures/${qs ? `?${qs}` : ''}`)
}

export function fetchCandidatureDetail(pk: number) {
  return api.get<CandidatureDetail>(`/admin/candidatures/${pk}/`)
}

export interface CandidatureReviewPayload {
  status: CandidatureStatus
  rank: number | ''
  photo: File | null
}

export function reviewCandidature(pk: number, payload: CandidatureReviewPayload) {
  const fd = new FormData()
  fd.append('status', payload.status)
  if (payload.rank !== '') fd.append('rank', String(payload.rank))
  if (payload.photo) fd.append('photo', payload.photo)
  return api.patch<CandidatureDetail>(`/admin/candidatures/${pk}/review/`, fd, true)
}

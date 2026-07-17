export type Gender = 'F' | 'M' | 'A'
export type Zone = 'urbaine' | 'rurale'
export type ParticipationType = 'individuel' | 'equipe'
export type CandidatureStatus = 'recue' | 'preselection' | 'finaliste' | 'laureat' | 'non_retenue'

export interface CandidatureFormData {
  full_name: string
  age: number | ''
  gender: Gender | ''
  phone: string
  email: string
  city: string
  zone: Zone | ''
  compassion_center: string
  project_title: string
  axis: string
  participation_type: ParticipationType
  team_members: string
  problem_statement: string
  proposed_solution: string
  beneficiaries_count: number | ''
  video_link: string
  project_file: File | null
  accepts_rules: boolean
}

export interface CandidatureListItem {
  id: number
  project_title: string
  full_name: string
  axis: string
  axis_display: string
  edition: number
  status: CandidatureStatus
  status_display: string
  created_at: string
}

export interface CandidatureDetail {
  id: number
  full_name: string
  age: number
  gender: Gender
  gender_display: string
  phone: string
  email: string
  city: string
  zone: Zone
  zone_display: string
  compassion_center: string
  project_title: string
  axis: string
  axis_display: string
  participation_type: ParticipationType
  participation_type_display: string
  team_members: string
  problem_statement: string
  proposed_solution: string
  beneficiaries_count: number
  video_link: string
  project_file: string | null
  accepts_rules: boolean
  status: CandidatureStatus
  status_display: string
  created_at: string
  edition: number
  rank: number | null
  rank_display: string | null
  photo: string | null
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface LaureateWinner {
  id: number
  full_name: string
  project_title: string
  city: string
  photo: string | null
}

export interface LaureateEdition {
  edition: number
  has_results: boolean
}

export interface LaureateDetailResponse {
  edition: number
  winners: { axis_slug: string; winner: LaureateWinner | null }[]
  results_announced: boolean
}

export interface ContactFormData {
  full_name: string
  email: string
  subject: string
  message: string
}

export interface ContactMessageListItem {
  id: number
  full_name: string
  email: string
  subject: string
  is_read: boolean
  created_at: string
}

export interface ContactMessageDetail extends ContactMessageListItem {
  message: string
}

export interface DashboardData {
  stats: {
    total: number
    recue: number
    preselection: number
    finaliste: number
    laureat: number
  }
  by_axis: { axis_slug: string; axis_label: string; count: number }[]
  unread_messages: number
  total_messages: number
  recent_candidatures: CandidatureListItem[]
  recent_messages: ContactMessageListItem[]
}

export interface AuthUser {
  authenticated: boolean
  username?: string
  full_name?: string
  is_staff?: boolean
}

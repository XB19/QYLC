import type { Candidature, ContactMessage } from '@prisma/client'
import {
  axisDisplay, genderDisplay, participationTypeDisplay, rankDisplay, statusDisplay, zoneDisplay,
} from '../constants'

const mediaUrl = (relativePath: string | null): string | null =>
  relativePath ? `/media/${relativePath}` : null

export function toCandidatureListItem(c: Candidature) {
  return {
    id: Number(c.id),
    project_title: c.project_title,
    full_name: c.full_name,
    axis: c.axis,
    axis_display: axisDisplay(c.axis),
    edition: c.edition,
    status: c.status,
    status_display: statusDisplay(c.status),
    created_at: c.created_at.toISOString(),
  }
}

export function toCandidatureDetail(c: Candidature) {
  return {
    id: Number(c.id),
    full_name: c.full_name,
    age: c.age,
    gender: c.gender,
    gender_display: genderDisplay(c.gender),
    phone: c.phone,
    email: c.email,
    city: c.city,
    zone: c.zone,
    zone_display: zoneDisplay(c.zone),
    compassion_center: c.compassion_center,
    project_title: c.project_title,
    axis: c.axis,
    axis_display: axisDisplay(c.axis),
    participation_type: c.participation_type,
    participation_type_display: participationTypeDisplay(c.participation_type),
    team_members: c.team_members,
    problem_statement: c.problem_statement,
    proposed_solution: c.proposed_solution,
    beneficiaries_count: c.beneficiaries_count,
    video_link: c.video_link,
    project_file: mediaUrl(c.project_file),
    accepts_rules: c.accepts_rules,
    status: c.status,
    status_display: statusDisplay(c.status),
    created_at: c.created_at.toISOString(),
    edition: c.edition,
    rank: c.rank,
    rank_display: rankDisplay(c.rank),
    photo: mediaUrl(c.photo),
  }
}

export function toLaureateWinner(c: Candidature) {
  return {
    id: Number(c.id),
    full_name: c.full_name,
    project_title: c.project_title,
    city: c.city,
    photo: mediaUrl(c.photo),
  }
}

export function toContactMessageListItem(m: ContactMessage) {
  return {
    id: Number(m.id),
    full_name: m.full_name,
    email: m.email,
    subject: m.subject,
    is_read: m.is_read,
    created_at: m.created_at.toISOString(),
  }
}

export function toContactMessageDetail(m: ContactMessage) {
  return { ...toContactMessageListItem(m), message: m.message }
}

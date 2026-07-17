export interface CalendarRawItem {
  num: number | null
  activity: string
  date: Date
  responsible: string
}

export interface CalendarItem extends CalendarRawItem {
  isPast: boolean
  isNext: boolean
}

export interface Milestone {
  label: string
  date: Date
  deadlineIso: string
}

// (numéro, activité, date, responsable)
export const CALENDAR_RAW: CalendarRawItem[] = [
  { num: 1, activity: 'Conception des visuels de « Qavah Youth Togo »', date: new Date(2025, 10, 10), responsible: 'Samuel' },
  { num: 2, activity: 'Publication des vidéos de « success stories » des éditions précédentes', date: new Date(2025, 10, 15), responsible: 'Samuel' },
  { num: 3, activity: 'Présentation et partage du concept note aux PF et FCP', date: new Date(2025, 11, 19), responsible: 'Félix' },
  { num: 4, activity: "Lancement de l'appel à candidatures en ligne", date: new Date(2026, 0, 8), responsible: 'Félix' },
  { num: 5, activity: "Clôture de l'appel à candidatures", date: new Date(2026, 1, 6), responsible: 'Félix' },
  { num: 6, activity: 'Étude des dossiers (vidéo et PDF) — présélection des 60 meilleurs projets', date: new Date(2026, 1, 25), responsible: "Comité d'organisation" },
  { num: 7, activity: 'Session de travail avec le jury sur les critères de notation', date: new Date(2026, 1, 27), responsible: 'Félix' },
  { num: 8, activity: 'Notation des vidéos par les membres du jury', date: new Date(2026, 2, 20), responsible: 'Jury' },
  { num: null, activity: 'Bootcamp intensif et Hackathon & Digital Lab', date: new Date(2026, 3, 1), responsible: "Comité d'organisation" },
  { num: 9, activity: 'Pitch final', date: new Date(2026, 6, 4), responsible: "Comité d'organisation" },
  { num: 10, activity: 'Remise des prix', date: new Date(2026, 7, 8), responsible: "Comité d'organisation" },
  { num: 11, activity: 'Suivi de la mise en œuvre des initiatives', date: new Date(2026, 8, 15), responsible: 'Nehemiah Lab' },
  { num: 12, activity: 'Reportage « success story » et publication', date: new Date(2026, 9, 15), responsible: "Comité d'organisation" },
]

export function buildCalendar(today: Date = new Date()): CalendarItem[] {
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  let nextFound = false

  return CALENDAR_RAW.map((item) => {
    const isPast = item.date < todayMidnight
    const isNext = !isPast && !nextFound ? (nextFound = true, true) : false
    return { ...item, isPast, isNext }
  })
}

export function nextMilestone(today: Date = new Date()): Milestone | null {
  const calendar = buildCalendar(today)
  const upcoming = calendar.find((item) => !item.isPast)
  if (!upcoming) return null

  const deadline = new Date(Date.UTC(
    upcoming.date.getFullYear(), upcoming.date.getMonth(), upcoming.date.getDate(), 9, 0, 0
  ))

  return { label: upcoming.activity, date: upcoming.date, deadlineIso: deadline.toISOString() }
}

export function remiseDesPrixDate(): Date | undefined {
  return CALENDAR_RAW.find((item) => item.activity.includes('Remise des prix'))?.date
}

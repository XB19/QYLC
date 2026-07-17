export interface Stat {
  icon: string
  target: number
  prefix: string
  label: string
}

export const STATS: Stat[] = [
  { icon: 'fa-solid fa-users', target: 100, prefix: '+', label: 'Participants' },
  { icon: 'fa-solid fa-user-tie', target: 20, prefix: '+', label: 'Mentors seniors' },
  { icon: 'fa-solid fa-graduation-cap', target: 12, prefix: '+', label: 'Projets finalistes' },
  { icon: 'fa-solid fa-bullseye', target: 4, prefix: '', label: 'Axes stratégiques' },
]

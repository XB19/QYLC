export const CURRENT_EDITION = 4

export const AXIS_CHOICES: [string, string][] = [
  ['leadership', 'Leadership & Impact Social'],
  ['entrepreneuriat', 'Innovation Économique & Entrepreneuriat'],
  ['digital', 'Technologie & Transformation Digitale'],
  ['environnement', 'Environnement, Culture & Durabilité'],
]

export const GENDER_CHOICES: [string, string][] = [
  ['F', 'Féminin'],
  ['M', 'Masculin'],
  ['A', 'Autre'],
]

export const ZONE_CHOICES: [string, string][] = [
  ['urbaine', 'Urbaine'],
  ['rurale', 'Rurale'],
]

export const PARTICIPATION_CHOICES: [string, string][] = [
  ['individuel', 'Candidature individuelle'],
  ['equipe', 'Candidature en équipe'],
]

export const STATUS_CHOICES: [string, string][] = [
  ['recue', 'Reçue'],
  ['preselection', 'En présélection'],
  ['finaliste', 'Finaliste'],
  ['laureat', 'Lauréat'],
  ['non_retenue', 'Non retenue'],
]

export const RANK_CHOICES: [number, string][] = [
  [1, '1er Prix'],
  [2, '2e Prix'],
  [3, '3e Prix'],
  [4, '4e Prix'],
  [5, '5e Prix'],
]

function displayOf<K extends string | number>(choices: [K, string][], value: K | null | undefined): string {
  if (value === null || value === undefined) return ''
  return choices.find(([v]) => v === value)?.[1] ?? String(value)
}

export const axisDisplay = (v: string) => displayOf(AXIS_CHOICES, v)
export const genderDisplay = (v: string) => displayOf(GENDER_CHOICES, v)
export const zoneDisplay = (v: string) => displayOf(ZONE_CHOICES, v)
export const participationTypeDisplay = (v: string) => displayOf(PARTICIPATION_CHOICES, v)
export const statusDisplay = (v: string) => displayOf(STATUS_CHOICES, v)
export const rankDisplay = (v: number | null) => (v === null ? null : displayOf(RANK_CHOICES, v))

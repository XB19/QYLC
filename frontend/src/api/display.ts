import { AXES } from '../content/axes'
import {
  GENDER_CHOICES, ZONE_CHOICES, PARTICIPATION_CHOICES, STATUS_CHOICES, RANK_CHOICES,
} from '../content/formChoices'
import { supabase } from '../lib/supabase'

function labelOf<K extends string | number>(choices: [K, string][], value: K | null | undefined): string {
  if (value === null || value === undefined) return ''
  return choices.find(([v]) => v === value)?.[1] ?? String(value)
}

export const axisDisplay = (v: string) => AXES.find((a) => a.slug === v)?.title ?? v
export const genderDisplay = (v: string) => labelOf(GENDER_CHOICES, v)
export const zoneDisplay = (v: string) => labelOf(ZONE_CHOICES, v)
export const participationTypeDisplay = (v: string) => labelOf(PARTICIPATION_CHOICES, v)
export const statusDisplay = (v: string) => labelOf(STATUS_CHOICES, v)
export const rankDisplay = (v: number | null) => (v === null ? null : labelOf(RANK_CHOICES, v))

/** URL publique d'une photo de lauréat (bucket public), ou null. */
export function laureatePhotoUrl(path: string | null): string | null {
  if (!path) return null
  return supabase.storage.from('laureats-photos').getPublicUrl(path).data.publicUrl
}

/** URL signée (1h) d'un dossier PDF (bucket privé, staff uniquement), ou null. */
export async function signedDossierUrl(path: string | null): Promise<string | null> {
  if (!path) return null
  const { data } = await supabase.storage.from('candidatures-dossiers').createSignedUrl(path, 3600)
  return data?.signedUrl ?? null
}

export function sanitizeFileName(name: string): string {
  const dot = name.lastIndexOf('.')
  const ext = dot >= 0 ? name.slice(dot) : ''
  const base = (dot >= 0 ? name.slice(0, dot) : name).replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80)
  const suffix = Math.random().toString(16).slice(2, 10)
  return `${base || 'fichier'}_${suffix}${ext}`
}

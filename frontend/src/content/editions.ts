export const CURRENT_EDITION = 4

export interface EditionInfo {
  year: number
  theme: string
}

export const EDITIONS_INFO: Record<number, EditionInfo> = {
  4: { year: 2026, theme: 'Innover ensemble pour transformer nos communautés' },
}

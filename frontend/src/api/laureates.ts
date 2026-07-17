import { api } from './client'
import type { LaureateDetailResponse, LaureateEdition } from './types'

export function fetchLaureateEditions() {
  return api.get<LaureateEdition[]>('/laureates/editions/')
}

export function fetchLaureateDetail(edition: number) {
  return api.get<LaureateDetailResponse>(`/laureates/${edition}/`)
}

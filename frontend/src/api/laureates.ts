import { supabase } from '../lib/supabase'
import { ApiError } from './client'
import { laureatePhotoUrl } from './display'
import type { LaureateDetailResponse, LaureateEdition } from './types'

export async function fetchLaureateEditions(): Promise<LaureateEdition[]> {
  const { data, error } = await supabase.rpc('get_laureate_editions')
  if (error) throw new ApiError(500, { detail: error.message })
  return (data ?? []) as LaureateEdition[]
}

export async function fetchLaureateDetail(edition: number): Promise<LaureateDetailResponse> {
  const { data, error } = await supabase.rpc('get_laureates', { p_edition: edition })
  if (error) throw new ApiError(500, { detail: error.message })

  const result = data as LaureateDetailResponse
  result.winners = (result.winners ?? []).map((w) => ({
    ...w,
    winner: w.winner ? { ...w.winner, photo: laureatePhotoUrl(w.winner.photo) } : null,
  }))
  return result
}

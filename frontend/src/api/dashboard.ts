import { supabase } from '../lib/supabase'
import { ApiError } from './client'
import { axisDisplay, statusDisplay } from './display'
import type { DashboardData } from './types'

export async function fetchDashboard(): Promise<DashboardData> {
  const { data, error } = await supabase.rpc('get_dashboard_stats')
  if (error) throw new ApiError(500, { detail: error.message })

  const raw = data as any
  return {
    ...raw,
    recent_candidatures: (raw.recent_candidatures ?? []).map((c: any) => ({
      ...c,
      axis_display: axisDisplay(c.axis),
      status_display: statusDisplay(c.status),
    })),
    recent_messages: raw.recent_messages ?? [],
  }
}

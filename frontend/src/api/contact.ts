import { supabase } from '../lib/supabase'
import { ApiError } from './client'
import type { ContactFormData, ContactMessageDetail, ContactMessageListItem, Paginated } from './types'

const PAGE_SIZE = 15

export async function submitContactMessage(data: ContactFormData) {
  const errors: Record<string, string[]> = {}
  if (!data.full_name.trim()) errors.full_name = ['Ce champ est requis.']
  if (!data.subject.trim()) errors.subject = ['Ce champ est requis.']
  if (!data.message.trim()) errors.message = ['Ce champ est requis.']
  if (!data.email.trim()) errors.email = ['Ce champ est requis.']
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) errors.email = ['Adresse email invalide.']
  if (Object.keys(errors).length > 0) throw new ApiError(400, errors)

  const { error } = await supabase.from('contact_messages').insert(data)
  if (error) throw new ApiError(500, { detail: 'Une erreur est survenue. Réessayez.' })
}

export async function fetchMessages(page = 1): Promise<Paginated<ContactMessageListItem> & { unread_count: number }> {
  const from = (page - 1) * PAGE_SIZE

  const [listRes, unreadRes] = await Promise.all([
    supabase
      .from('contact_messages')
      .select('id, full_name, email, subject, is_read, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
  ])
  if (listRes.error) throw new ApiError(500, { detail: listRes.error.message })

  const total = listRes.count ?? 0
  const numPages = Math.ceil(total / PAGE_SIZE)
  return {
    count: total,
    next: page < numPages ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results: (listRes.data ?? []) as ContactMessageListItem[],
    unread_count: unreadRes.count ?? 0,
  }
}

export async function fetchMessageDetail(pk: number): Promise<ContactMessageDetail> {
  const { data, error } = await supabase.from('contact_messages').select('*').eq('id', pk).single()
  if (error || !data) throw new ApiError(404, { detail: 'Introuvable.' })
  return data as ContactMessageDetail
}

export async function markMessageRead(pk: number): Promise<ContactMessageDetail> {
  const { data, error } = await supabase.rpc('mark_message_read', { p_id: pk })
  if (error) throw new ApiError(500, { detail: error.message })
  return data as ContactMessageDetail
}

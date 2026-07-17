import { api } from './client'
import type { ContactFormData, ContactMessageDetail, ContactMessageListItem, Paginated } from './types'

export function submitContactMessage(data: ContactFormData) {
  return api.post('/contact/', data)
}

export function fetchMessages(page?: number) {
  const qs = page ? `?page=${page}` : ''
  return api.get<Paginated<ContactMessageListItem> & { unread_count: number }>(`/admin/messages/${qs}`)
}

export function fetchMessageDetail(pk: number) {
  return api.get<ContactMessageDetail>(`/admin/messages/${pk}/`)
}

export function markMessageRead(pk: number) {
  return api.patch<ContactMessageDetail>(`/admin/messages/${pk}/mark-read/`)
}

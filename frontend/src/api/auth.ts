import { api } from './client'
import type { AuthUser } from './types'

export function fetchMe() {
  return api.get<AuthUser>('/auth/me/')
}

export function login(username: string, password: string) {
  return api.post<AuthUser>('/auth/login/', { username, password })
}

export function logout() {
  return api.post<void>('/auth/logout/')
}

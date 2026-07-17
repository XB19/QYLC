/**
 * Erreur portant soit un message global ({detail}), soit des erreurs
 * par champ ({champ: [messages]}) — même contrat qu'avant la migration
 * Supabase, pour que les pages (Apply, Contact, Login) restent inchangées.
 */
export class ApiError extends Error {
  status: number
  data: any

  constructor(status: number, data: any) {
    super(typeof data?.detail === 'string' ? data.detail : `Erreur (${status})`)
    this.status = status
    this.data = data
  }
}

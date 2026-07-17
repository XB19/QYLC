import { useEffect } from 'react'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title
      ? `${title} — Qavah Youth Leadership Challenge 2026`
      : 'Qavah Youth Leadership Challenge 2026'
  }, [title])
}

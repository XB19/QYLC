import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { initPageEffects } from '../lib/pageEffects'

/**
 * Ré-applique les comportements de static/js/main.js (Django) à chaque
 * changement de route, puisqu'en SPA le DOM n'est jamais rechargé.
 */
export function useMainEffects() {
  const location = useLocation()

  useEffect(() => {
    // Laisse React peindre le nouveau contenu de page avant de scanner le DOM.
    const raf = requestAnimationFrame(() => {
      window.scrollTo({ top: 0 })
    })
    const timeout = setTimeout(() => {
      const cleanup = initPageEffects()
      ;(window as any).__qylcCleanup = cleanup
    }, 0)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timeout)
      const cleanup = (window as any).__qylcCleanup
      if (cleanup) cleanup()
    }
  }, [location.pathname])
}

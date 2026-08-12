import { useEffect, useRef } from 'react'
import { launchConfetti } from '../lib/pageEffects'

interface SuccessModalProps {
  title: string
  message: string
  wish?: string
  onClose: () => void
}

export default function SuccessModal({ title, message, wish, onClose }: SuccessModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const okRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    document.body.classList.add('modal-open')
    okRef.current?.focus()

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stop: (() => void) | undefined
    if (canvasRef.current && !reduceMotion) {
      stop = launchConfetti(canvasRef.current)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.classList.remove('modal-open')
      document.removeEventListener('keydown', onKeyDown)
      if (stop) stop()
      previousFocus?.focus()
    }
  }, [onClose])

  return (
    <div
      id="successModal"
      className="modal-overlay show"
      role="dialog"
      aria-modal="true"
      aria-labelledby="successModalTitle"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <canvas className="confetti-canvas" ref={canvasRef} />
      <div className="modal-box">
        <button type="button" className="modal-close" aria-label="Fermer" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>
        <div className="modal-icon">
          <i className="fa-solid fa-circle-check" />
        </div>
        <h3 id="successModalTitle">{title}</h3>
        <p>{message}</p>
        {wish && <p className="modal-wish">{wish}</p>}
        <button type="button" className="btn-primary modal-ok" ref={okRef} onClick={onClose}>
          OK, j'ai compris
        </button>
      </div>
    </div>
  )
}

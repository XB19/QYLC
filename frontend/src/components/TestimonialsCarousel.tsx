import { useEffect, useRef, useState } from 'react'
import type { Testimonial } from '../content/testimonials'

const AUTOPLAY_DELAY = 6500

interface TestimonialsCarouselProps {
  testimonials: Testimonial[]
}

export default function TestimonialsCarousel({ testimonials }: TestimonialsCarouselProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduceMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ).current

  const hasMultiple = testimonials.length > 1

  useEffect(() => {
    if (!hasMultiple || paused || reduceMotion) return
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % testimonials.length)
    }, AUTOPLAY_DELAY)
    return () => window.clearInterval(timer)
  }, [hasMultiple, paused, reduceMotion, testimonials.length])

  if (testimonials.length === 0) return null

  const current = testimonials[index]

  function goTo(i: number) {
    setIndex((i + testimonials.length) % testimonials.length)
  }

  return (
    <div
      className="testimonial-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="testimonial-content" key={`content-${index}`}>
        <i className="fa-solid fa-quote-left testimonial-quote-mark" aria-hidden="true"></i>

        <p>&laquo;&nbsp;{current.quote}&nbsp;&raquo;</p>

        <div className="author-box">
          <div>
            <h4>{current.name}</h4>
            <span>{current.role}</span>
          </div>
        </div>

        {hasMultiple && (
          <div className="testimonial-nav">
            <button type="button" aria-label="Témoignage précédent" onClick={() => goTo(index - 1)}>
              <i className="fa-solid fa-chevron-left"></i>
            </button>
            <button type="button" aria-label="Témoignage suivant" onClick={() => goTo(index + 1)}>
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        )}
      </div>

      <div className="testimonial-image">
        <img src={current.photo} alt={current.name} key={`photo-${index}`} />

        {hasMultiple && (
          <div className="slider-dots">
            {testimonials.map((t, i) => (
              <span
                key={t.name}
                className={i === index ? 'active' : ''}
                role="button"
                tabIndex={0}
                aria-label={`Voir le témoignage de ${t.name}`}
                onClick={() => goTo(i)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i) } }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

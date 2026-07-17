/* =====================================================================
   Portage 1:1 de static/js/main.js (Django) en TypeScript.
   Ce module manipule le DOM directement (comme l'original) plutôt que
   d'être redécomposé en hooks par composant : objectif = zéro
   régression comportementale par rapport au site Django d'origine.
   Appelé depuis useMainEffects() à chaque changement de route.
   ===================================================================== */

const REDUCE_MOTION =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('fr-FR')
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

type Cleanup = () => void

function initMobileMenu(): Cleanup {
  const menuBtn = document.querySelector<HTMLElement>('.mobile-menu-btn')
  const mobileMenu = document.querySelector<HTMLElement>('.mobile-menu')
  if (!menuBtn || !mobileMenu) return () => {}

  const onToggle = () => {
    mobileMenu.classList.toggle('active')
    menuBtn.classList.toggle('active')
  }
  const onLinkClick = () => {
    mobileMenu.classList.remove('active')
    menuBtn.classList.remove('active')
  }

  menuBtn.addEventListener('click', onToggle)
  const links = Array.from(mobileMenu.querySelectorAll('a'))
  links.forEach((link) => link.addEventListener('click', onLinkClick))

  return () => {
    menuBtn.removeEventListener('click', onToggle)
    links.forEach((link) => link.removeEventListener('click', onLinkClick))
  }
}

function initNavbarScroll(): Cleanup {
  const navbar = document.querySelector<HTMLElement>('.navbar')
  if (!navbar) return () => {}

  const toggle = () => navbar.classList.toggle('scrolled', window.scrollY > 30)
  toggle()
  window.addEventListener('scroll', toggle, { passive: true })
  return () => window.removeEventListener('scroll', toggle)
}

function initScrollReveal(): Cleanup {
  const targets = document.querySelectorAll<HTMLElement>(
    'section:not(.hero):not(.page-hero), .reveal, .axe-card, .step-card, .award-card, ' +
      '.stat-box, .gallery-track, .faq-column, .about-grid, .testimonial-card'
  )
  if (!targets.length) return () => {}

  targets.forEach((el) => el.classList.add('reveal'))

  document
    .querySelectorAll<HTMLElement>(
      '.axes-grid, .steps-grid, .awards-grid, .stats-grid, .criteria-grid, .prize-table tbody tr, ' +
        '.apply-steps, .about-values, .laureates-grid, .editions-grid'
    )
    .forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        child.classList.add('reveal', 'reveal-child')
        ;(child as HTMLElement).style.transitionDelay = REDUCE_MOTION
          ? '0ms'
          : `${Math.min(i * 90, 450)}ms`
      })
    })

  if (REDUCE_MOTION || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in-view'))
    document.querySelectorAll('.reveal-child').forEach((el) => el.classList.add('in-view'))
    return () => {}
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  )

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
  return () => observer.disconnect()
}

function animateCounter(el: HTMLElement) {
  const target =
    parseFloat(el.dataset.target || el.textContent?.replace(/[^\d.-]/g, '') || '0') || 0
  const prefix = el.dataset.prefix || ''
  const suffix = el.dataset.suffix || ''
  const duration = REDUCE_MOTION ? 0 : Math.min(1800, 600 + target)
  const finalText = prefix + formatNumber(target) + suffix

  el.style.display = 'inline-block'
  el.textContent = finalText
  el.style.minWidth = el.offsetWidth + 'px'

  if (duration === 0) {
    el.textContent = finalText
    return
  }

  el.textContent = prefix + formatNumber(0) + suffix
  const start = performance.now()

  function tick(now: number) {
    const progress = Math.min((now - start) / duration, 1)
    const value = target * easeOutExpo(progress)
    el.textContent = prefix + formatNumber(value) + suffix
    if (progress < 1) requestAnimationFrame(tick)
    else el.textContent = finalText
  }

  requestAnimationFrame(tick)
}

function initCounters(): Cleanup {
  const counters = document.querySelectorAll<HTMLElement>('.counter[data-target]')
  if (!counters.length) return () => {}

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter)
    return () => {}
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target as HTMLElement)
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.4 }
  )

  counters.forEach((el) => observer.observe(el))
  return () => observer.disconnect()
}

function initCountdowns(): Cleanup {
  const widgets = document.querySelectorAll<HTMLElement>('.countdown[data-deadline]')
  if (!widgets.length) return () => {}

  const timers: number[] = []

  widgets.forEach((widget) => {
    const deadline = new Date(widget.dataset.deadline || '').getTime()
    const days = widget.querySelector<HTMLElement>('[data-unit="days"] .cd-value')
    const hours = widget.querySelector<HTMLElement>('[data-unit="hours"] .cd-value')
    const minutes = widget.querySelector<HTMLElement>('[data-unit="minutes"] .cd-value')
    const seconds = widget.querySelector<HTMLElement>('[data-unit="seconds"] .cd-value')
    const doneLabel = widget.dataset.doneLabel || "C'est le grand jour !"

    function render() {
      const diff = deadline - Date.now()
      if (isNaN(deadline) || diff <= 0) {
        widget.classList.add('countdown-done')
        widget.innerHTML = `<span class="countdown-finished">${doneLabel}</span>`
        window.clearInterval(timer)
        return
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24))
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24)
      const m = Math.floor((diff / (1000 * 60)) % 60)
      const s = Math.floor((diff / 1000) % 60)
      if (days) days.textContent = pad(d)
      if (hours) hours.textContent = pad(h)
      if (minutes) minutes.textContent = pad(m)
      if (seconds) seconds.textContent = pad(s)
    }

    render()
    const timer = window.setInterval(render, 1000)
    timers.push(timer)
  })

  return () => timers.forEach((t) => window.clearInterval(t))
}

function initHeroSlideshow(): Cleanup {
  const stage = document.querySelector<HTMLElement>('.hero-slides')
  if (!stage) return () => {}

  const slides = Array.from(stage.querySelectorAll<HTMLElement>('.hero-slide'))
  if (slides.length < 2 || REDUCE_MOTION) return () => {}

  let index = slides.findIndex((s) => s.classList.contains('active'))
  if (index < 0) index = 0

  const timer = window.setInterval(() => {
    slides[index].classList.remove('active')
    index = (index + 1) % slides.length
    slides[index].classList.add('active')
  }, 5500)

  return () => window.clearInterval(timer)
}

function initHeroParallax(): Cleanup {
  const hero = document.querySelector<HTMLElement>('.hero')
  const glow = document.querySelector<HTMLElement>('.hero-glow')
  if (!hero || !glow || REDUCE_MOTION || window.matchMedia('(max-width: 768px)').matches) {
    return () => {}
  }

  const onMove = (e: MouseEvent) => {
    const rect = hero.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    glow.style.transform = `translate(${x * 40}px, ${y * 40}px)`
  }
  const onLeave = () => {
    glow.style.transform = 'translate(0, 0)'
  }

  hero.addEventListener('mousemove', onMove)
  hero.addEventListener('mouseleave', onLeave)
  return () => {
    hero.removeEventListener('mousemove', onMove)
    hero.removeEventListener('mouseleave', onLeave)
  }
}

function initGalleryMarquee(): Cleanup {
  const tracks = document.querySelectorAll<HTMLElement>('.gallery-track')
  if (!tracks.length) return () => {}

  tracks.forEach((track) => {
    if (!track.dataset.cloned) {
      track.insertAdjacentHTML('beforeend', track.innerHTML)
      track.dataset.cloned = 'true'
    }
  })

  if (!('IntersectionObserver' in window)) return () => {}

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      ;(entry.target as HTMLElement).style.animationPlayState = entry.isIntersecting
        ? 'running'
        : 'paused'
    })
  })

  tracks.forEach((track) => observer.observe(track))
  return () => observer.disconnect()
}

function initTestimonialSlider(): Cleanup {
  const wrapper = document.querySelector<HTMLElement>('.testimonials')
  if (!wrapper) return () => {}

  const slides = Array.from(wrapper.querySelectorAll<HTMLElement>('.testimonial-card'))
  const nav = wrapper.querySelector<HTMLElement>('.testimonial-nav')
  const dotsWrap = wrapper.querySelector<HTMLElement>('.slider-dots')

  if (slides.length <= 1) {
    if (nav) nav.style.display = 'none'
    if (dotsWrap) dotsWrap.style.display = 'none'
    return () => {}
  }

  let current = slides.findIndex((s) => s.classList.contains('active'))
  if (current < 0) current = 0

  const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll<HTMLElement>('span')) : []

  function show(i: number) {
    slides[current].classList.remove('active')
    slides[current].style.display = 'none'
    if (dots[current]) dots[current].classList.remove('active')

    current = (i + slides.length) % slides.length

    slides[current].classList.add('active')
    slides[current].style.display = 'flex'
    if (dots[current]) dots[current].classList.add('active')
  }

  slides.forEach((s, i) => {
    s.classList.toggle('active', i === current)
    s.style.display = i === current ? 'flex' : 'none'
  })
  dots.forEach((d, i) => d.classList.toggle('active', i === current))

  const prevBtn = wrapper.querySelector<HTMLButtonElement>('.testimonial-nav button:first-child')
  const nextBtn = wrapper.querySelector<HTMLButtonElement>('.testimonial-nav button:last-child')
  const onPrev = () => show(current - 1)
  const onNext = () => show(current + 1)
  if (prevBtn) prevBtn.addEventListener('click', onPrev)
  if (nextBtn) nextBtn.addEventListener('click', onNext)

  const dotHandlers: Array<[HTMLElement, () => void]> = dots.map((dot, i) => {
    const handler = () => show(i)
    dot.addEventListener('click', handler)
    return [dot, handler]
  })

  let auto: number | undefined
  const onEnter = () => window.clearInterval(auto)
  const onLeave = () => {
    auto = window.setInterval(() => show(current + 1), 7000)
  }

  if (!REDUCE_MOTION) {
    auto = window.setInterval(() => show(current + 1), 7000)
    wrapper.addEventListener('mouseenter', onEnter)
    wrapper.addEventListener('mouseleave', onLeave)
  }

  return () => {
    if (prevBtn) prevBtn.removeEventListener('click', onPrev)
    if (nextBtn) nextBtn.removeEventListener('click', onNext)
    dotHandlers.forEach(([dot, handler]) => dot.removeEventListener('click', handler))
    wrapper.removeEventListener('mouseenter', onEnter)
    wrapper.removeEventListener('mouseleave', onLeave)
    window.clearInterval(auto)
  }
}

function initFaqAccordion(): Cleanup {
  const items = Array.from(document.querySelectorAll<HTMLDetailsElement>('.faq-column details'))
  if (!items.length) return () => {}

  function openItem(item: HTMLDetailsElement) {
    const panel = item.querySelector<HTMLElement>('p')
    if (!panel) return
    item.setAttribute('open', '')
    panel.style.height = 'auto'
    const h = panel.offsetHeight
    panel.style.height = '0px'
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    panel.offsetHeight
    panel.style.height = h + 'px'
    panel.addEventListener('transitionend', () => { panel.style.height = 'auto' }, { once: true })
  }

  function closeItem(item: HTMLDetailsElement) {
    const panel = item.querySelector<HTMLElement>('p')
    if (!panel) return
    panel.style.height = panel.offsetHeight + 'px'
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    panel.offsetHeight
    panel.style.height = '0px'
    panel.addEventListener('transitionend', () => { item.removeAttribute('open') }, { once: true })
  }

  const handlers: Array<[HTMLElement, (e: Event) => void]> = []

  items.forEach((item) => {
    const summary = item.querySelector('summary')
    const panel = item.querySelector('p')
    if (!summary || !panel) return

    const handler = (e: Event) => {
      e.preventDefault()
      const isOpen = item.hasAttribute('open')
      items.forEach((other) => {
        if (other !== item && other.hasAttribute('open')) closeItem(other)
      })
      if (isOpen) closeItem(item)
      else openItem(item)
    }

    summary.addEventListener('click', handler)
    handlers.push([summary, handler])
  })

  return () => handlers.forEach(([el, handler]) => el.removeEventListener('click', handler))
}

function initBackToTop(): Cleanup {
  const btn = document.createElement('button')
  btn.className = 'back-to-top'
  btn.setAttribute('aria-label', 'Retour en haut de page')
  btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>'
  document.body.appendChild(btn)

  const onScroll = () => btn.classList.toggle('visible', window.scrollY > 500)
  const onClick = () => window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? 'auto' : 'smooth' })

  window.addEventListener('scroll', onScroll, { passive: true })
  btn.addEventListener('click', onClick)

  return () => {
    window.removeEventListener('scroll', onScroll)
    btn.remove()
  }
}

/* ---------------------------------------------------------------
   TOASTS — exporté pour usage direct depuis les composants React
   (newsletter du footer, etc.)
--------------------------------------------------------------- */

export function showToast(message: string, type?: 'success' | 'error') {
  let host = document.querySelector<HTMLElement>('.toast-host')
  if (!host) {
    host = document.createElement('div')
    host.className = 'toast-host'
    document.body.appendChild(host)
  }

  const toast = document.createElement('div')
  toast.className = 'toast' + (type ? ' toast-' + type : '')
  toast.textContent = message
  host.appendChild(toast)

  requestAnimationFrame(() => toast.classList.add('show'))
  setTimeout(() => {
    toast.classList.remove('show')
    setTimeout(() => toast.remove(), 400)
  }, 4200)
}

/* ---------------------------------------------------------------
   CONFETTIS — exporté pour usage direct par le composant SuccessModal
--------------------------------------------------------------- */

export function launchConfetti(canvas: HTMLCanvasElement): Cleanup {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const dpr = window.devicePixelRatio || 1

  function resize() {
    canvas.width = canvas.offsetWidth * dpr
    canvas.height = canvas.offsetHeight * dpr
  }
  resize()

  const colors = ['#F68B1F', '#FFD600', '#2F1CCF', '#ffffff', '#A84724']
  const particles = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 * dpr - Math.random() * canvas.height * 0.5,
    size: (Math.random() * 7 + 4) * dpr,
    color: colors[Math.floor(Math.random() * colors.length)],
    speedY: (Math.random() * 2.5 + 2) * dpr,
    speedX: (Math.random() - 0.5) * 2 * dpr,
    rotation: Math.random() * 360,
    spin: (Math.random() - 0.5) * 10,
    shape: Math.random() > 0.5 ? 'rect' : 'circle',
  }))

  let frame = 0
  const maxFrames = 260
  let cancelled = false

  function tick() {
    if (cancelled || !ctx) return
    frame++
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    particles.forEach((p) => {
      p.y += p.speedY
      p.x += p.speedX + Math.sin(frame / 15 + p.x) * 0.6
      p.rotation += p.spin

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate((p.rotation * Math.PI) / 180)
      ctx.fillStyle = p.color

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      } else {
        ctx.beginPath()
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    })

    if (frame < maxFrames) requestAnimationFrame(tick)
    else ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  requestAnimationFrame(tick)
  return () => { cancelled = true }
}

/* ---------------------------------------------------------------
   INITIALISATION GLOBALE — appelé à chaque changement de route
--------------------------------------------------------------- */

export function initPageEffects(): Cleanup {
  document.documentElement.classList.add('js-ready')

  const cleanups = [
    initMobileMenu(),
    initNavbarScroll(),
    initScrollReveal(),
    initCounters(),
    initCountdowns(),
    initHeroSlideshow(),
    initHeroParallax(),
    initGalleryMarquee(),
    initTestimonialSlider(),
    initFaqAccordion(),
    initBackToTop(),
  ]

  return () => cleanups.forEach((cleanup) => cleanup())
}

import type { MouseEvent } from 'react'

/** Общие якоря для всех вариантов навигации и будущих секций. */
export const sectionIds = {
  hero: 'hero',
  about: 'about',
  advantages: 'advantages',
  reviews: 'reviews',
  request: 'request',
} as const

export const navigationLinks = [
  { label: 'about', href: `#${sectionIds.about}` },
  { label: 'advantages', href: `#${sectionIds.advantages}` },
  { label: 'reviews', href: `#${sectionIds.reviews}` },
]

export const anchorScrollEvents = {
  start: 'nomi:anchor-scroll-start',
  end: 'nomi:anchor-scroll-end',
} as const

let anchorScrolling = false
let finishPreviousScroll: (() => void) | undefined

export function isAnchorScrolling() {
  return anchorScrolling
}

/** Удерживает шапку видимой до остановки прокрутки или вмешательства пользователя. */
function trackAnchorScroll() {
  finishPreviousScroll?.()
  anchorScrolling = true
  window.dispatchEvent(new Event(anchorScrollEvents.start))
  let frame = 0
  let previousY = window.scrollY
  let stableSince = performance.now()
  const startedAt = stableSince
  let finished = false

  function finish() {
    if (finished) return
    finished = true
    cancelAnimationFrame(frame)
    window.removeEventListener('scrollend', finish)
    window.removeEventListener('wheel', interrupt)
    window.removeEventListener('touchstart', interrupt)
    window.removeEventListener('pointerdown', interrupt)
    window.removeEventListener('keydown', interruptKey)
    finishPreviousScroll = undefined
    anchorScrolling = false
    window.dispatchEvent(new Event(anchorScrollEvents.end))
  }

  function interrupt() {
    finish()
  }
  function interruptKey(event: KeyboardEvent) {
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
        'Home',
        'End',
        ' ',
      ].includes(event.key)
    )
      finish()
  }

  function tick(now: number) {
    if (Math.abs(window.scrollY - previousY) > 0.5) stableSince = now
    previousY = window.scrollY
    // Fallback для браузеров без scrollend, в том числе для уже достигнутой цели.
    if (now - stableSince >= 180 || now - startedAt >= 5000) finish()
    else frame = requestAnimationFrame(tick)
  }

  finishPreviousScroll = finish
  window.addEventListener('scrollend', finish)
  window.addEventListener('wheel', interrupt, { passive: true })
  window.addEventListener('touchstart', interrupt, { passive: true })
  window.addEventListener('pointerdown', interrupt, { passive: true })
  window.addEventListener('keydown', interruptKey)
  frame = requestAnimationFrame(tick)
}

export function scrollToAnchor(href: string) {
  if (window.location.hash !== href) window.history.pushState(null, '', href)
  const target = document.getElementById(href.slice(1))
  if (!target) return
  const header = document.querySelector<HTMLElement>('[data-site-header]')
  const offset =
    href === `#${sectionIds.hero}`
      ? 0
      : (header?.getBoundingClientRect().height ?? 0)
  const transition =
    href === '#' + sectionIds.about
      ? target.closest<HTMLElement>('[data-hero-about-transition]')
      : null
  const transitionDistance = transition
    ? Number.parseFloat(
        getComputedStyle(transition).getPropertyValue(
          '--hero-about-transition-distance',
        ),
      )
    : Number.NaN
  const targetTop =
    transition && Number.isFinite(transitionDistance)
      ? transition.getBoundingClientRect().top +
        window.scrollY +
        transitionDistance
      : window.scrollY + target.getBoundingClientRect().top
  const top = Math.max(0, targetTop - offset)
  trackAnchorScroll()
  window.scrollTo({
    top,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  })
}

export function isPlainNavigation(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

export function handleAnchorClick(event: MouseEvent<HTMLAnchorElement>) {
  if (!isPlainNavigation(event)) return
  event.preventDefault()
  scrollToAnchor(event.currentTarget.hash)
}

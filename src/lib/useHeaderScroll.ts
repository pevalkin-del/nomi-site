import { useLayoutEffect, useRef, useState } from 'react'
import { anchorScrollEvents, isAnchorScrolling, sectionIds } from './navigation'
import { createHeaderScrollState, updateHeaderScroll } from './headerScroll'

type HeaderTheme = 'dark' | 'light'

/** Один механизм для всех ширин: измерение, сохранение места и направление скролла. */
export function useHeaderScroll(menuOpen: boolean) {
  const shellRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(false)
  const [theme, setTheme] = useState<HeaderTheme>('dark')

  useLayoutEffect(() => {
    const shell = shellRef.current!
    const header = headerRef.current!
    const slot = slotRef.current!
    const root = document.documentElement
    const previousOffset = root.style.getPropertyValue('--site-header-offset')
    const measure = () => {
      slot.style.height = `${header.getBoundingClientRect().height}px`
      root.style.setProperty(
        '--site-header-offset',
        `${shell.getBoundingClientRect().height}px`,
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(shell)
    measure()
    return () => {
      observer.disconnect()
      if (previousOffset)
        root.style.setProperty('--site-header-offset', previousOffset)
      else root.style.removeProperty('--site-header-offset')
    }
  }, [])

  useLayoutEffect(() => {
    let state = createHeaderScrollState(window.scrollY)
    let frame = 0
    let restoringMenuScroll = document.body.style.position === 'fixed'
    const hero = document.getElementById(sectionIds.hero)
    const transition = document.querySelector<HTMLElement>(
      '[data-hero-about-transition]',
    )
    const updateTheme = () => {
      const headerBottom = shellRef.current?.getBoundingClientRect().bottom ?? 0
      let nextTheme: HeaderTheme = 'dark'

      for (const section of document.querySelectorAll<HTMLElement>(
        '[data-header-theme]',
      )) {
        if (section.getBoundingClientRect().top <= headerBottom) {
          const sectionTheme = section.dataset.headerTheme
          if (sectionTheme === 'light' || sectionTheme === 'dark')
            nextTheme = sectionTheme
        }
      }

      setTheme(nextTheme)
    }
    const sample = () => {
      frame = 0
      const maxY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      const position = Math.min(maxY, Math.max(0, window.scrollY))
      if (document.body.style.position === 'fixed') {
        restoringMenuScroll = true
        state = createHeaderScrollState(position)
        setHidden(false)
        return
      }
      if (restoringMenuScroll) {
        state = createHeaderScrollState(position)
        restoringMenuScroll = false
      }
      const inHero = hero
        ? hero.getBoundingClientRect().bottom > 0 &&
          transition?.dataset.transitionState !== 'settled'
        : position === 0
      updateTheme()
      state = updateHeaderScroll(
        state,
        position,
        inHero || menuOpen || isAnchorScrolling(),
      )
      setHidden(state.hidden)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sample)
    }
    const reset = () => {
      state = createHeaderScrollState(window.scrollY)
      setHidden(false)
      updateTheme()
      schedule()
    }
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Tab') reset()
    }
    sample()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', reset)
    window.addEventListener(anchorScrollEvents.start, reset)
    window.addEventListener(anchorScrollEvents.end, reset)
    window.addEventListener('keydown', keyboard)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', reset)
      window.removeEventListener(anchorScrollEvents.start, reset)
      window.removeEventListener(anchorScrollEvents.end, reset)
      window.removeEventListener('keydown', keyboard)
    }
  }, [menuOpen])

  return { shellRef, headerRef, slotRef, hidden: hidden && !menuOpen, theme }
}

import { useLayoutEffect, type RefObject } from 'react'
import { ABOUT_BENEFITS_TIMELINE, bindBenefits } from './aboutBenefits'

export const HERO_ABOUT_TRANSITION_TIMELINE = {
  sectionHeights: 1,
  heroText: { start: 0, end: 0.25, blur: 12 },
  aboutRise: { start: 0.1, end: 0.75 },
  aboutTitle: { firstStart: 0.3, lineDuration: 0.25, lineStagger: 0.15 },
  tracker: { start: 0.55, end: 0.95, distance: 80 },
} as const

export const ABOUT_FRAME_TIMELINE = {
  sectionHeights: 0.6,
  phases: {
    marker: [0, 0.05],
    top: [0.05, 0.25],
    right: [0.25, 0.45],
    bottom: [0.45, 0.65],
    left: [0.65, 0.85],
    glass: [0.85, 1],
  },
} as const

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function rangeProgress(value: number, start: number, end: number) {
  if (end <= start) return value >= end ? 1 : 0
  return clamp((value - start) / (end - start))
}

export function useHeroAboutTransition(
  stageRef: RefObject<HTMLDivElement | null>,
) {
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    let frame = 0
    let distance = 0
    const about = stage.querySelector<HTMLElement>('.about')!
    const composition = about.querySelector<HTMLElement>('.about__layout')!
    const header = document.querySelector<HTMLElement>('[data-site-header]')
    const phases = Object.entries(ABOUT_FRAME_TIMELINE.phases)
    let frameDistance = 0
    let lastFrameProgress = -1
    let updateBenefits: (progress: number) => void
    let benefitsDistance = 0
    let heroHeight = 0
    let desktop = false

    const measure = () => {
      const height = about.clientHeight
      distance = height * HERO_ABOUT_TRANSITION_TIMELINE.sectionHeights
      frameDistance = height * ABOUT_FRAME_TIMELINE.sectionHeights
      stage.style.setProperty('--hero-about-transition-distance', distance + 'px')
      // Reserve the header's height on both sides to keep the optical axis centered.
      const available = height - 2 * (header?.offsetHeight ?? 0)
      composition.style.setProperty(
        '--about-layout-scale',
        String(clamp(available / composition.offsetHeight)),
      )
      desktop = window.matchMedia('(min-width: 1280px)').matches
      const layout = desktop ? 'desktop' : 'responsive'
      benefitsDistance =
        height * ABOUT_BENEFITS_TIMELINE[layout].sectionHeights
      heroHeight = stage.querySelector<HTMLElement>('.hero')!.offsetHeight
      updateBenefits = bindBenefits(about, desktop)
    }

    const setProgress = () => {
      frame = 0
      const travelled = -stage.getBoundingClientRect().top
      const benefitsStart = reducedMotionQuery.matches
        ? heroHeight
        : distance + frameDistance
      updateBenefits(
        reducedMotionQuery.matches && desktop
          ? 1
          : clamp((travelled - benefitsStart) / benefitsDistance),
      )
      const progress = reducedMotionQuery.matches
        ? 0
        : clamp(travelled / distance)
      const frameProgress = reducedMotionQuery.matches
        ? 1
        : clamp((travelled - distance) / frameDistance)
      if (frameProgress !== lastFrameProgress) {
        for (const [phase, [start, end]] of phases) {
          const value = rangeProgress(frameProgress, start, end)
          about.style.setProperty('--frame-' + phase, String(value))
        }
        lastFrameProgress = frameProgress
      }
      const { heroText, aboutRise, tracker, aboutTitle } =
        HERO_ABOUT_TRANSITION_TIMELINE
      const aboutRiseProgress = rangeProgress(
        progress,
        aboutRise.start,
        aboutRise.end,
      )

      stage.style.setProperty(
        '--hero-text-progress',
        String(rangeProgress(progress, heroText.start, heroText.end)),
      )
      stage.style.setProperty(
        '--about-rise-progress',
        String(aboutRiseProgress),
      )
      stage.style.setProperty(
        '--about-tracker-progress',
        String(rangeProgress(progress, tracker.start, tracker.end)),
      )
      stage.style.setProperty(
        '--about-tracker-distance',
        String(tracker.distance) + 'px',
      )
      stage.style.setProperty(
        '--hero-text-blur',
        String(
          heroText.blur * rangeProgress(progress, heroText.start, heroText.end),
        ) + 'px',
      )
      stage.dataset.transitionState = progress >= 1 ? 'settled' : 'active'
      stage.dataset.aboutRiseState =
        aboutRiseProgress >= 1 ? 'complete' : 'active'
      stage.dataset.reducedMotion = reducedMotionQuery.matches
        ? 'true'
        : 'false'

      let lineIndex = 0
      stage
        .querySelectorAll<HTMLElement>('[data-about-title-line]')
        .forEach((line) => {
          if (
            line.parentElement &&
            getComputedStyle(line.parentElement).display === 'none'
          )
            return
          const start =
            aboutTitle.firstStart + lineIndex++ * aboutTitle.lineStagger
          line.style.setProperty(
            '--about-line-progress',
            String(
              rangeProgress(progress, start, start + aboutTitle.lineDuration),
            ),
          )
        })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(setProgress)
    }
    const resize = () => {
      measure()
      schedule()
    }
    const reducedMotionChanged = () => schedule()

    measure()
    setProgress()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', resize)
    reducedMotionQuery.addEventListener('change', reducedMotionChanged)
    const observer = new ResizeObserver(resize)
    observer.observe(about)
    observer.observe(composition)
    if (header) observer.observe(header)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      reducedMotionQuery.removeEventListener('change', reducedMotionChanged)
      observer.disconnect()
    }
  }, [stageRef])
}

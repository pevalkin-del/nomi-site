import { useRef, type CSSProperties, type ReactNode } from 'react'
import { ABOUT_BENEFITS_TIMELINE } from '../lib/aboutBenefits'
import {
  ABOUT_FRAME_TIMELINE,
  useHeroAboutTransition,
} from '../lib/useHeroAboutTransition'

export default function HeroAboutTransition({
  children,
}: {
  children: ReactNode
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  useHeroAboutTransition(stageRef)

  return (
    <div
      ref={stageRef}
      className="hero-about-transition"
      style={
        {
          '--about-frame-ratio': ABOUT_FRAME_TIMELINE.sectionHeights,
          '--benefits-desktop': ABOUT_BENEFITS_TIMELINE.desktop.sectionHeights,
          '--benefits-responsive':
            ABOUT_BENEFITS_TIMELINE.responsive.sectionHeights,
        } as CSSProperties
      }
      data-hero-about-transition
    >
      {children}
    </div>
  )
}

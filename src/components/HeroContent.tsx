import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import RequestButton from './RequestButton'
import { useAnimationCompletion } from '../lib/useAnimationCompletion'

export type HeroContentPhase = 'waiting' | 'revealing' | 'ready'

type HeroContentProps = {
  phase: HeroContentPhase
  onRevealComplete: () => void
}

const description = (
  <>
    We analyze your pet&apos;s activity, sleep, and behavior{' '}
    <br className="hero__desktop-break" />
    to provide personalized care recommendations
  </>
)

/** Маски повторяют фактические переносы текста и сохраняют его место в потоке. */
export default function HeroContent({
  phase,
  onRevealComplete,
}: HeroContentProps) {
  const textRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const descriptionRef = useRef<HTMLParagraphElement>(null)
  const requestRef = useRef<HTMLDivElement>(null)
  const [lineCount, setLineCount] = useState(1)
  const [textComplete, setTextComplete] = useState(false)
  const revealingText = phase === 'revealing' && !textComplete
  const revealingRequest = phase === 'revealing' && textComplete

  useLayoutEffect(() => {
    if (phase === 'ready' || textComplete) return
    const paragraph = descriptionRef.current!
    const measureLines = () => {
      const lineHeight = Number.parseFloat(
        getComputedStyle(paragraph).lineHeight,
      )
      const height = paragraph.getBoundingClientRect().height
      setLineCount(Math.max(1, Math.round(height / lineHeight)))
    }
    measureLines()
    const observer = new ResizeObserver(measureLines)
    observer.observe(paragraph)
    return () => observer.disconnect()
  }, [phase, textComplete])

  useLayoutEffect(() => {
    if (!revealingText) return

    const animations = textRef.current!.getAnimations({ subtree: true })
    const titleStart = titleRef.current!.getAnimations()[0]?.startTime
    // Если при ресайзе добавились строки, они продолжают общий таймлайн.
    if (titleStart != null) {
      animations.forEach((animation) => {
        if (animation.startTime !== titleStart) animation.startTime = titleStart
      })
    }

    let disposed = false
    void Promise.allSettled(animations.map(({ finished }) => finished)).then(
      () => {
        if (!disposed) setTextComplete(true)
      },
    )
    return () => {
      disposed = true
    }
  }, [revealingText, lineCount])

  useAnimationCompletion(requestRef, revealingRequest, onRevealComplete)

  return (
    <div className="hero__content" inert={phase !== 'ready'}>
      <div ref={textRef} className="hero__text">
        <div className="hero__title-mask">
          <h1 ref={titleRef} id="hero-title" className="hero__title">
            Smart pet tracker
          </h1>
        </div>
        <div className="hero__description">
          <p ref={descriptionRef} className="hero__description-text">
            {description}
          </p>
          {revealingText && (
            <div className="hero__description-masks" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, index) => (
                <div
                  className="hero__description-mask"
                  key={index}
                  style={{ '--hero-line-index': index } as CSSProperties}
                >
                  <div className="hero__description-line">
                    <p className="hero__description-copy">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="hero__request-mask" data-reveal={revealingRequest}>
        <div ref={requestRef} className="hero__request-reveal">
          <RequestButton className="hero__request" />
        </div>
      </div>
    </div>
  )
}

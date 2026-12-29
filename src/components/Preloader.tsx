import { useLayoutEffect, useRef, useState } from 'react'
import { preloaderLogo } from '../assets/preloader/logo'
import { trackPreloaderProgress } from '../lib/preloaderProgress'
import { useAnimationCompletion } from '../lib/useAnimationCompletion'

type PreloaderProps = {
  mediaReady: Promise<void>
  onFadeComplete: () => void
}

/** Стартовый экран с отдельным исчезновением логотипа и счётчика. */
export default function Preloader({
  mediaReady,
  onFadeComplete,
}: PreloaderProps) {
  const screenRef = useRef<HTMLDialogElement>(null)
  const maskRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const fading = progress === 100

  useLayoutEffect(() => {
    const screen = screenRef.current!
    const mask = maskRef.current!
    const controller = new AbortController()
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    screen.toggleAttribute('data-reveal', !motion.matches)
    screen.addEventListener('cancel', (event) => event.preventDefault(), {
      signal: controller.signal,
    })
    motion.addEventListener(
      'change',
      (event) => {
        if (event.matches) screen.removeAttribute('data-reveal')
      },
      { signal: controller.signal },
    )

    screen.showModal()

    const revealFinished = Promise.allSettled(
      mask.getAnimations({ subtree: true }).map(({ finished }) => finished),
    )
    const ready = Promise.all([
      document.fonts.ready,
      mediaReady,
      revealFinished,
    ])
    const stopProgress = trackPreloaderProgress(ready, setProgress)

    return () => {
      stopProgress()
      controller.abort()
      screen.close()
    }
  }, [mediaReady])

  useAnimationCompletion(groupRef, fading, onFadeComplete)

  return (
    <dialog
      ref={screenRef}
      className="preloader"
      aria-label="Nomi"
      closedby="none"
      data-state={fading ? 'fading' : 'loading'}
    >
      <div ref={groupRef} className="preloader__group">
        <div ref={maskRef} className="preloader__mask" aria-hidden="true">
          <svg
            className="preloader__logo"
            viewBox={preloaderLogo.viewBox}
            fill={preloaderLogo.fill}
            fillOpacity={preloaderLogo.fillOpacity}
            focusable="false"
          >
            {preloaderLogo.letters.map(({ letter, path }) => (
              <g className="preloader__letter" key={letter}>
                <path d={path} />
              </g>
            ))}
          </svg>
        </div>
        <span
          className="preloader__counter"
          role="progressbar"
          aria-label="Загрузка сайта"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          {progress}%
        </span>
      </div>
    </dialog>
  )
}

import { useLayoutEffect, type RefObject } from 'react'

const visibleScreenThreshold = 0.95

export function useHeroContentStart(
  photoRef: RefObject<HTMLDivElement | null>,
  active: boolean,
  videoComplete: boolean,
  onStart: () => void,
) {
  useLayoutEffect(() => {
    const photo = photoRef.current
    if (!active || !photo) return
    if (videoComplete) {
      onStart()
      return
    }

    let frame = 0
    const checkMask = () => {
      const { top, bottom, height } = photo.getBoundingClientRect()
      const viewportHeight = document.documentElement.clientHeight
      const clip = getComputedStyle(photo).clipPath
      const insets = clip.match(/^inset\(([^)]+)\)/)?.[1].split(/\s+/)
      const bottomInset = insets?.[2] ?? insets?.[0] ?? '0'
      const insetValue = Number.parseFloat(bottomInset)
      const clippedHeight = bottomInset.endsWith('%')
        ? (height * insetValue) / 100
        : insetValue
      const visibleHeight =
        Math.min(viewportHeight, bottom - clippedHeight) - Math.max(0, top)

      if (visibleHeight >= viewportHeight * visibleScreenThreshold) {
        onStart()
      } else {
        frame = requestAnimationFrame(checkMask)
      }
    }

    checkMask()
    return () => cancelAnimationFrame(frame)
  }, [active, onStart, photoRef, videoComplete])
}

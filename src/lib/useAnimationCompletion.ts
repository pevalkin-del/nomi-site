import { useLayoutEffect, type RefObject } from 'react'

export function useAnimationCompletion(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onComplete: () => void,
) {
  useLayoutEffect(() => {
    if (!active || !ref.current) return

    let disposed = false
    const animations = ref.current.getAnimations()
    void Promise.allSettled(animations.map(({ finished }) => finished)).then(
      () => {
        if (!disposed) onComplete()
      },
    )

    return () => {
      disposed = true
    }
  }, [active, onComplete, ref])
}

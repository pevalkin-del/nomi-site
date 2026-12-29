import { useLayoutEffect } from 'react'

export function useIntroScrollGutter(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return

    const root = document.documentElement
    const updateGutter = () => {
      root.toggleAttribute(
        'data-intro-scroll-gutter',
        root.scrollHeight > root.clientHeight,
      )
    }

    updateGutter()
    const observer = new ResizeObserver(updateGutter)
    observer.observe(document.body)
    window.addEventListener('resize', updateGutter)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateGutter)
      root.removeAttribute('data-intro-scroll-gutter')
    }
  }, [active])
}

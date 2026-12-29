const finishDuration = 180

export function trackPreloaderProgress(
  ready: Promise<unknown>,
  onProgress: (progress: number) => void,
) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let startedAt: number | undefined
  let finishedAt: number | undefined
  let progress = 0
  let finishFrom = 0
  let resourcesReady = false

  void ready.then(() => {
    resourcesReady = true
  })

  const tick = (now: number) => {
    startedAt ??= now

    if (motion.matches) {
      progress = resourcesReady ? 100 : progress
    } else if (resourcesReady) {
      if (finishedAt === undefined) {
        finishedAt = now
        finishFrom = progress
      }
      const fraction = Math.min(1, (now - finishedAt) / finishDuration)
      progress = finishFrom + (100 - finishFrom) * fraction
    } else {
      // Сглаженная оценка: фактическую готовность обозначают только 100%.
      progress = Math.min(99, 100 * (1 - Math.exp(-(now - startedAt) / 750)))
    }

    onProgress(Math.floor(progress))
    if (progress < 100) frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

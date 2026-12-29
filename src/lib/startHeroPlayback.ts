const startupTimeout = 15_000

type PlaybackResult = 'playing' | 'fallback' | 'aborted'

export function startHeroPlayback(
  video: HTMLVideoElement,
  signal: AbortSignal,
): Promise<PlaybackResult> {
  if (signal.aborted) return Promise.resolve('aborted')

  return new Promise((resolve) => {
    const listeners = new AbortController()
    const options = { once: true, signal: listeners.signal }
    let deadline = 0

    const finish = (result: PlaybackResult) => {
      if (listeners.signal.aborted) return
      listeners.abort()
      window.clearTimeout(deadline)
      if (result === 'fallback') video.pause()
      resolve(result)
    }
    const scheduleDeadline = () => {
      window.clearTimeout(deadline)
      // В фоновой вкладке браузер может приостановить выдачу кадров.
      if (!document.hidden) {
        deadline = window.setTimeout(() => finish('fallback'), startupTimeout)
      }
    }

    signal.addEventListener('abort', () => finish('aborted'), options)
    video.addEventListener('error', () => finish('fallback'), options)
    document.addEventListener('visibilitychange', scheduleDeadline, {
      signal: listeners.signal,
    })
    scheduleDeadline()

    if (video.error) {
      finish('fallback')
      return
    }

    void video.play().then(
      () => {
        if (listeners.signal.aborted) return
        if (!video.videoWidth) {
          finish('fallback')
          return
        }

        // Пробуем прочитать декодированный кадр, пока видео закрыто прелоудером.
        const sample = document.createElement('canvas')
        sample.width = 1
        sample.height = 1
        const context = sample.getContext('2d', { willReadFrequently: true })
        const checkFrame = () => {
          if (
            video.readyState < video.HAVE_CURRENT_DATA ||
            video.currentTime <= 0
          ) {
            return
          }
          context?.drawImage(video, 0, 0, 1, 1)
          if (context?.getImageData(0, 0, 1, 1).data[3] === 0) return
          finish('playing')
        }
        video.addEventListener('timeupdate', checkFrame, {
          signal: listeners.signal,
        })
        checkFrame()
      },
      () => finish('fallback'),
    )
  })
}

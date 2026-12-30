import { useCallback, useEffect, useRef, useState } from 'react'
import photoDesktop from '../assets/photo/hero-desktop.png'
import HeroContent, { type HeroContentPhase } from './HeroContent'
import SiteHeader from './SiteHeader'
import { sectionIds } from '../lib/navigation'
import { startHeroPlayback } from '../lib/startHeroPlayback'
import { useAnimationCompletion } from '../lib/useAnimationCompletion'
import { useHeroContentStart } from '../lib/useHeroContentStart'
import { useIntroScrollGutter } from '../lib/useIntroScrollGutter'

export type HeroIntroPhase = 'preloader' | 'revealing-video' | 'video-ready'

type HeroProps = {
  introPhase: HeroIntroPhase
  onMediaReady: () => void
  onVideoRevealComplete: () => void
}

/** Hero по эталонам Figma: 1920×1080, 768×1024 и 390×800. */
export default function Hero({
  introPhase,
  onMediaReady,
  onVideoRevealComplete,
}: HeroProps) {
  const photoRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [usePoster, setUsePoster] = useState(false)
  const [contentPhase, setContentPhase] = useState<HeroContentPhase>('waiting')
  const startContent = useCallback(() => setContentPhase('revealing'), [])
  const finishContent = useCallback(() => setContentPhase('ready'), [])

  useEffect(() => {
    const video = videoRef.current!
    const controller = new AbortController()

    const prepareMedia = async () => {
      const result = await startHeroPlayback(video, controller.signal)
      if (result === 'fallback') {
        const poster = new Image()
        poster.src = photoDesktop
        await poster.decode().catch(() => {})
      }
      if (controller.signal.aborted) return

      setUsePoster(result === 'fallback')
      onMediaReady()
    }

    void prepareMedia()
    return () => controller.abort()
  }, [onMediaReady])

  useAnimationCompletion(
    photoRef,
    introPhase === 'revealing-video',
    onVideoRevealComplete,
  )
  useHeroContentStart(
    photoRef,
    introPhase !== 'preloader' && contentPhase === 'waiting',
    introPhase === 'video-ready',
    startContent,
  )
  useIntroScrollGutter(introPhase !== 'video-ready' || contentPhase !== 'ready')

  return (
    <section
      id={sectionIds.hero}
      className="hero"
      data-header-theme="dark"
      data-intro={introPhase}
      data-content={contentPhase}
      aria-labelledby="hero-title"
      lang="en"
    >
      <div ref={photoRef} className="hero__photo" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero__media"
          src={`${import.meta.env.BASE_URL}video/Dog-h264.mp4`}
          hidden={usePoster}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        {usePoster && <img className="hero__media" src={photoDesktop} alt="" />}
      </div>
      <SiteHeader introComplete={contentPhase === 'ready'} />
      <HeroContent phase={contentPhase} onRevealComplete={finishContent} />
    </section>
  )
}

import { useCallback, useState } from 'react'
import Hero, { type HeroIntroPhase } from './components/Hero'
import Preloader from './components/Preloader'

function createHeroMediaGate() {
  let complete!: () => void
  const ready = new Promise<void>((resolve) => {
    complete = resolve
  })
  return { ready, complete }
}

function App() {
  const [introPhase, setIntroPhase] = useState<HeroIntroPhase>('preloader')
  const [heroMedia] = useState(createHeroMediaGate)
  const revealVideo = useCallback(() => setIntroPhase('revealing-video'), [])
  const finishIntro = useCallback(() => setIntroPhase('video-ready'), [])

  return (
    <>
      {introPhase === 'preloader' && (
        <Preloader mediaReady={heroMedia.ready} onFadeComplete={revealVideo} />
      )}
      <main>
        <Hero
          introPhase={introPhase}
          onMediaReady={heroMedia.complete}
          onVideoRevealComplete={finishIntro}
        />
      </main>
    </>
  )
}

export default App

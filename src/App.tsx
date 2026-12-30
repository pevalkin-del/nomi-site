import { useCallback, useState } from 'react'
import Hero, { type HeroIntroPhase } from './components/Hero'
import About from './components/About'
import Preloader from './components/Preloader'
import HeroAboutTransition from './components/HeroAboutTransition'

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
        <HeroAboutTransition>
          <Hero
            introPhase={introPhase}
            onMediaReady={heroMedia.complete}
            onVideoRevealComplete={finishIntro}
          />
          <About />
        </HeroAboutTransition>
      </main>
    </>
  )
}

export default App

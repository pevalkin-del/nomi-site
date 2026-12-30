// Fractions of one block's scroll distance. The gap before exit is reading time.
export const ABOUT_BENEFITS_TIMELINE = {
  desktop: {
    sectionHeights: 1.2,
    title: [0, 0.16],
    line: [0.1, 0.42],
    rows: [
      [0.36, 0.5],
      [0.46, 0.6],
      [0.56, 0.7],
      [0.66, 0.8],
    ],
  },
  responsive: {
    sectionHeights: 1.5,
    title: [0, 0.1],
    rows: [
      [0.08, 0.2],
      [0.18, 0.3],
      [0.28, 0.4],
    ],
    exit: [0.9, 1],
    last: {
      title: [0, 0.12],
      rows: [
        [0.1, 0.26],
        [0.22, 0.38],
        [0.34, 0.5],
      ],
    },
  },
} as const

function phase(position: number, [start, end]: readonly [number, number]) {
  return Math.max(0, Math.min(1, (position - start) / (end - start)))
}

export function bindBenefits(about: HTMLElement, desktop: boolean) {
  const container = about.querySelector(
    desktop ? '.about__annotations' : '.about__mobile-copy',
  )!
  const blocks = Array.from(
    container.querySelectorAll<HTMLElement>('.about__benefit'),
    (element) => ({
      element,
      title: element.querySelector('h3')!,
      rows: Array.from(element.querySelectorAll('li')),
    }),
  )
  const lines = container.querySelectorAll<SVGPathElement>('.about__line path')
  const config = ABOUT_BENEFITS_TIMELINE
  let previous = -1
  return (progress: number) => {
    if (progress === previous) return
    previous = progress
    blocks.forEach(({ element, title, rows }, index) => {
      const local = progress * blocks.length - index
      const last = index === blocks.length - 1
      const timing = desktop
        ? config.desktop
        : last
          ? config.responsive.last
          : config.responsive
      const fade =
        desktop || last ? 1 : 1 - phase(local, config.responsive.exit)
      const heading = phase(local, timing.title) * fade
      element.style.visibility = heading > 0 ? 'visible' : 'hidden'
      title.style.opacity = String(heading)
      rows.forEach((row, i) => {
        const interval = timing.rows[i]
        row.style.opacity = String(interval ? phase(local, interval) * fade : 0)
      })
      if (desktop)
        lines[index].style.strokeDashoffset = String(
          1 - phase(local, config.desktop.line),
        )
    })
  }
}

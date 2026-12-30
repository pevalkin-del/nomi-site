import type { CSSProperties } from 'react'
import trackerImage from '../assets/about/tracker.png'
import { sectionIds } from '../lib/navigation'

const benefits = [
  {
    title: 'We’re keeping an eye on it',
    details: ['[ activity ]', '[ sleep ]', '[ walks ]', '[ behavior ]'],
    className: 'about__benefit--monitoring',
    connector: { viewBox: '0 0 534.354 144.854', path: 'M534 144.5L390 0.5H0' },
  },
  {
    title: 'We understand',
    details: [
      '[ what has changed? ]',
      '[ what is normal for him? ]',
      '[ what are the patterns? ]',
    ],
    className: 'about__benefit--analysis',
    connector: {
      viewBox: '0 0 550.918 177.274',
      path: 'M550.5 177C519.788 130.161 453.093 47.3386 422.381 0.5H0',
    },
  },
  {
    title: 'We’ll give you a hint',
    details: [
      '[ what to do today ]',
      '[ how to adjust your routine ]',
      '[ what to pay attention to ]',
    ],
    className: 'about__benefit--recommendations',
    connector: {
      viewBox: '0 0 556.043 100.354',
      path: 'M555.689 100L456.189 0.5H0',
    },
  },
] as const

function BenefitCopy({ benefit }: { benefit: (typeof benefits)[number] }) {
  return (
    <div className={`about__benefit ${benefit.className}`}>
      <h3>{benefit.title}</h3>
      <ul>
        {benefit.details.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
    </div>
  )
}

const trackerVariants = {
  desktop: {
    compositionWidth: 1920,
    compositionHeight: 750,
    imageX: 451,
    imageY: 45,
    imageWidth: 1018,
    imageHeight: 575,
    frameX: 738,
    frameY: 108,
    frameSize: 446.154,
    borderWidth: 0.892,
    focusSize: 464,
  },
  tablet: {
    compositionWidth: 768,
    compositionHeight: 675,
    imageX: 38.4,
    imageY: 42,
    imageWidth: 691.2,
    imageHeight: 517.5,
    frameX: 184.2,
    frameY: 96.7,
    frameSize: 401.538,
    borderWidth: 0.803,
    focusSize: 417.6,
  },
  mobile: {
    compositionWidth: 390,
    compositionHeight: 382,
    imageX: -29.64,
    imageY: 34.3,
    imageWidth: 449.28,
    imageHeight: 336.375,
    frameX: 65.13,
    frameY: 62.85,
    frameSize: 261,
    borderWidth: 0.522,
    focusSize: 271.44,
  },
} as const

type TrackerVariant = keyof typeof trackerVariants

const trackerAspectRatio = 2720 / 1536
const glassBlurPx = 4
const edges = [
  { phase: 'top', path: 'M0 0H100', x: 'var(--frame-top)', y: '0' },
  { phase: 'right', path: 'M100 0V100', x: '1', y: 'var(--frame-right)' },
  {
    phase: 'bottom',
    path: 'M100 100H0',
    x: '(1 - var(--frame-bottom))',
    y: '1',
  },
  { phase: 'left', path: 'M0 100V0', x: '0', y: '(1 - var(--frame-left))' },
] as const

function TrackerMedia({ variant }: { variant: TrackerVariant }) {
  const {
    compositionWidth,
    compositionHeight,
    imageX,
    imageY,
    imageWidth,
    imageHeight,
    frameX,
    frameY,
    frameSize,
    focusSize,
    borderWidth,
  } = trackerVariants[variant]
  const id = 'about-tracker-' + variant
  const square = { x: frameX, y: frameY, width: frameSize, height: frameSize }
  const marker = (100 * (focusSize - frameSize)) / frameSize
  const markerRect = {
    x: -marker / 2,
    y: -marker / 2,
    width: marker,
    height: marker,
  }
  // The original centered crop was scaled by height. Keep that scale and
  // center, but give both layers the full raster width, including the shadow.
  const fullWidth = imageHeight * trackerAspectRatio
  const fullX = imageX + (imageWidth - fullWidth) / 2
  const padding = 4 * glassBlurPx
  const filterBounds = {
    x: fullX - padding,
    y: imageY - padding,
    width: fullWidth + 2 * padding,
    height: imageHeight + 2 * padding,
  }

  return (
    <svg
      className={'about__tracker-media about__tracker-media--' + variant}
      viewBox={`0 0 ${compositionWidth} ${compositionHeight}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <image
          id={id}
          href={trackerImage}
          x={fullX}
          y={imageY}
          width={fullWidth}
          height={imageHeight}
        />
        <mask id={id + '-outside'} maskUnits="userSpaceOnUse" {...filterBounds}>
          <rect {...filterBounds} fill="white" />
          <rect {...square} fill="black" />
        </mask>
        <filter
          id={id + '-glass'}
          filterUnits="userSpaceOnUse"
          {...filterBounds}
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={glassBlurPx} />
        </filter>
      </defs>
      <use href={'#' + id} />
      <g className="about__glass" mask={`url(#${id}-outside)`}>
        <use href={'#' + id} filter={`url(#${id}-glass)`} />
      </g>
      <svg
        {...square}
        viewBox="0 0 100 100"
        overflow="visible"
        fill="var(--color-black)"
      >
        {edges.map(({ phase, path }) => (
          <path
            key={phase}
            d={path}
            fill="none"
            stroke="var(--color-black)"
            strokeWidth={(100 * borderWidth) / frameSize}
            pathLength="1"
            strokeDasharray="1 1"
            style={{ strokeDashoffset: `calc(1 - var(--frame-${phase}, 0))` }}
          />
        ))}
        <rect {...markerRect} style={{ opacity: 'var(--frame-marker, 0)' }} />
        {edges.map(({ phase, x, y }) => (
          <rect
            key={phase}
            {...markerRect}
            style={{
              opacity: `sign(var(--frame-${phase}, 0))`,
              transform: `translate(calc(100px * ${x}), calc(100px * ${y}))`,
            }}
          />
        ))}
      </svg>
    </svg>
  )
}

function TrackerVisual({ responsive = false }: { responsive?: boolean }) {
  return (
    <div className="about__tracker">
      {responsive ? (
        <>
          <TrackerMedia variant="tablet" />
          <TrackerMedia variant="mobile" />
        </>
      ) : (
        <TrackerMedia variant="desktop" />
      )}
    </div>
  )
}

export default function About() {
  return (
    <section
      id={sectionIds.about}
      className="about"
      data-header-theme="light"
      aria-labelledby="about-title"
      lang="en"
    >
      <div
        className="about__layout"
        style={{
          '--about-image-bottom': `${trackerVariants.desktop.imageY + trackerVariants.desktop.imageHeight}px`,
        } as CSSProperties}
      >
        <h2 id="about-title" className="about__title">
          <span className="about__title-mask">
            <span className="about__title-line" data-about-title-line>
              You know your pet.
            </span>
          </span>
          <span className="about__title-mask about__title-mask--narrow">
            <span className="about__title-line" data-about-title-line>
              We help you get to know
            </span>
          </span>
          <span className="about__title-mask about__title-mask--narrow">
            <span className="about__title-line" data-about-title-line>
              them even better
            </span>
          </span>
          <span className="about__title-mask about__title-mask--wide">
            <span className="about__title-line" data-about-title-line>
              We help you get to know them even better
            </span>
          </span>
        </h2>

        <div className="about__desktop-composition">
          <TrackerVisual />
          <div className="about__annotations">
            {benefits.map(({ connector, title }, index) => (
              <svg
                key={title}
                className={'about__line about__line--' + (index + 1)}
                viewBox={connector.viewBox}
                preserveAspectRatio="none"
                overflow="visible"
                aria-hidden="true"
              >
                <path
                  d={connector.path}
                  fill="none"
                  stroke="var(--color-black)"
                  pathLength="1"
                  strokeDasharray="1 1"
                  strokeDashoffset="1"
                />
              </svg>
            ))}
            {benefits.map((benefit) => (
              <BenefitCopy key={benefit.title} benefit={benefit} />
            ))}
          </div>
        </div>

        <div className="about__responsive-composition">
          <TrackerVisual responsive />
        </div>
        <div className="about__mobile-copy">
          {benefits.map((benefit) => (
            <div key={benefit.title}>
              <BenefitCopy benefit={benefit} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

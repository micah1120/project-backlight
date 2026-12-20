import { useEffect, useId, useState } from 'react'

import { usePageIntroDone } from '@/components/layout/PageIntro'

function roundedRect(x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  return `M ${x + radius} ${y} H ${x + w - radius} A ${radius} ${radius} 0 0 1 ${x + w} ${y + radius} V ${y + h - radius} A ${radius} ${radius} 0 0 1 ${x + w - radius} ${y + h} H ${x + radius} A ${radius} ${radius} 0 0 1 ${x} ${y + h - radius} V ${y + radius} A ${radius} ${radius} 0 0 1 ${x + radius} ${y} Z`
}

function circlePath(cx: number, cy: number, r: number) {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`
}

const windowStrokes = [
  roundedRect(68, 40, 744, 460, 16),
  'M 88 92 H 792',
  circlePath(96, 66, 5),
  circlePath(114, 66, 5),
  circlePath(132, 66, 5),
  roundedRect(160, 54, 228, 24, 12),
]

const contentStrokes = [
  'M 236 92 V 500',
  circlePath(104, 124, 10),
  roundedRect(88, 150, 132, 34, 8),
  roundedRect(88, 194, 132, 34, 8),
  roundedRect(88, 238, 132, 34, 8),
  roundedRect(88, 282, 132, 34, 8),
  roundedRect(260, 118, 92, 16, 4),
  roundedRect(260, 146, 210, 8, 4),
  roundedRect(260, 172, 520, 168, 10),
  roundedRect(260, 358, 340, 8, 4),
  roundedRect(260, 376, 250, 8, 4),
  roundedRect(260, 406, 72, 56, 8),
  roundedRect(348, 418, 160, 8, 4),
  roundedRect(348, 436, 110, 8, 4),
  roundedRect(668, 416, 104, 36, 8),
]

const CONTENT_START_S = 1.8
const CONTENT_STEP_S = 0.09
const CONTENT_DURATION_S = 0.62

export function CmsDashboardReveal() {
  const introDone = usePageIntroDone()
  const rawId = useId().replace(/:/g, '')
  const clipId = `cms-window-${rawId}`
  const shadowId = `cms-shadow-${rawId}`
  const [loaded, setLoaded] = useState(() => document.readyState === 'complete')

  useEffect(() => {
    if (document.readyState === 'complete') {
      setLoaded(true)
      return
    }
    const onLoad = () => setLoaded(true)
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  const play = introDone && loaded
  const fadeAt =
    CONTENT_START_S +
    (contentStrokes.length - 1) * CONTENT_STEP_S +
    CONTENT_DURATION_S +
    0.12

  return (
    <figure className="mx-auto w-full max-w-3xl">
      <svg
        viewBox="0 0 880 540"
        className="cms-reveal h-auto w-full"
        data-play={play ? 'true' : undefined}
        role="img"
        aria-label="A simple website dashboard open in a browser window"
        style={{ ['--cms-fade-at' as string]: `${fadeAt}s` }}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="68" y="40" width="744" height="460" rx="16" />
          </clipPath>
          <filter id={shadowId} x="-8%" y="-8%" width="120%" height="130%">
            <feDropShadow
              dx="0"
              dy="14"
              stdDeviation="16"
              floodColor="#000"
              floodOpacity="0.1"
            />
          </filter>
        </defs>

        <g className="cms-fill">
          <rect width="880" height="540" rx="22" fill="#f3f0eb" />
          <g filter={`url(#${shadowId})`}>
            <rect x="68" y="40" width="744" height="460" rx="16" fill="#fff" />
          </g>
          <g clipPath={`url(#${clipId})`}>
            <path
              d="M 84 40 H 796 A 16 16 0 0 1 812 56 V 92 H 68 V 56 A 16 16 0 0 1 84 40 Z"
              fill="#f6f6f4"
            />
            <circle cx="96" cy="66" r="5" fill="#e4e4e1" />
            <circle cx="114" cy="66" r="5" fill="#e4e4e1" />
            <circle cx="132" cy="66" r="5" fill="#e4e4e1" />
            <rect x="160" y="54" width="228" height="24" rx="12" fill="#fff" />
            <text
              x="176"
              y="70"
              fill="#8a8a8a"
              fontSize="12"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              yoursite.com/pages
            </text>
            <rect x="68" y="92" width="168" height="408" fill="#161616" />
            <circle cx="104" cy="124" r="10" fill="#fff" />
            <text
              x="122"
              y="128"
              fill="#fff"
              fontSize="13"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              Site
            </text>
            <rect x="88" y="150" width="132" height="34" rx="8" fill="#fff" />
            <rect x="88" y="194" width="132" height="34" rx="8" fill="#2a2a2a" />
            <rect x="88" y="238" width="132" height="34" rx="8" fill="#2a2a2a" />
            <rect x="88" y="282" width="132" height="34" rx="8" fill="#2a2a2a" />
            <text
              x="104"
              y="172"
              fill="#111"
              fontSize="13"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              Home
            </text>
            {[
              ['About', 216],
              ['Gallery', 260],
              ['Contact', 304],
            ].map(([label, y]) => (
              <text
                key={label}
                x="104"
                y={y}
                fill="#ffffff"
                fillOpacity="0.72"
                fontSize="13"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
              >
                {label}
              </text>
            ))}
            <text
              x="260"
              y="132"
              fill="#111"
              fontSize="22"
              className="font-heading"
            >
              Home
            </text>
            <rect x="260" y="146" width="210" height="8" rx="4" fill="#eceae6" />
            <rect x="260" y="172" width="520" height="168" rx="10" fill="#d5e3ee" />
            <path d="M 260 292 H 780 V 330 A 10 10 0 0 1 770 340 H 270 A 10 10 0 0 1 260 330 Z" fill="#cfc6b8" />
            <path d="M 430 250 L 520 292 H 340 Z" fill="#b7c3b0" />
            <circle cx="340" cy="214" r="16" fill="#f4efe4" />
            <rect x="260" y="358" width="340" height="8" rx="4" fill="#eceae6" />
            <rect x="260" y="376" width="250" height="8" rx="4" fill="#f1efeb" />
            <rect x="260" y="406" width="72" height="56" rx="8" fill="#e7e2da" />
            <rect x="348" y="418" width="160" height="8" rx="4" fill="#eceae6" />
            <rect x="348" y="436" width="110" height="8" rx="4" fill="#f1efeb" />
            <rect x="668" y="416" width="104" height="36" rx="8" fill="#111" />
            <text
              x="720"
              y="439"
              textAnchor="middle"
              fill="#fff"
              fontSize="13"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              Save
            </text>
          </g>
        </g>

        <g className="cms-strokes">
          <path
            d={roundedRect(1.25, 1.25, 877.5, 537.5, 22)}
            pathLength={1}
            className="cms-stroke cms-stroke-frame"
          />
          {windowStrokes.map((d) => (
            <path key={d} d={d} pathLength={1} className="cms-stroke cms-stroke-window" />
          ))}
          {contentStrokes.map((d, index) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="cms-stroke cms-stroke-content"
              style={{
                animationDelay: `${CONTENT_START_S + index * CONTENT_STEP_S}s`,
              }}
            />
          ))}
        </g>
      </svg>
    </figure>
  )
}

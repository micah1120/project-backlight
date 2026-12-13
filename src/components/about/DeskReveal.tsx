import { useEffect, useRef, useState } from 'react'

import { deskOutline } from '@/components/about/deskOutlinePath'
import { usePageIntroDone } from '@/components/layout/PageIntro'

export function DeskReveal() {
  const introDone = usePageIntroDone()
  const pathRef = useRef<SVGPathElement>(null)
  const [length, setLength] = useState(0)
  const [loaded, setLoaded] = useState(
    () => document.readyState === 'complete',
  )

  useEffect(() => {
    const path = pathRef.current
    if (!path) return
    setLength(path.getTotalLength())
  }, [])

  useEffect(() => {
    if (document.readyState === 'complete') {
      setLoaded(true)
      return
    }
    const onLoad = () => setLoaded(true)
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  const play = introDone && loaded && length > 0

  return (
    <div className="relative mx-auto w-full md:w-3/4 lg:w-[37.5%] lg:max-w-lg">
      <svg
        viewBox={`0 0 ${deskOutline.width} ${deskOutline.height}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden
      >
        <path
          ref={pathRef}
          d={deskOutline.d}
          className="desk-outline-path"
          style={
            length
              ? {
                  strokeDasharray: length,
                  strokeDashoffset: length,
                  ['--desk-stroke-length' as string]: `${length}`,
                }
              : { opacity: 0 }
          }
          data-drawing={play ? 'true' : undefined}
        />
      </svg>
      <img
        src="/about/studio-desk-black.png?v=1"
        alt="Front view of the studio desk: laptop, iMac, and a clamp lamp on the table edge"
        className="desk-photo-reveal relative w-full object-contain"
        data-reveal={play ? 'true' : undefined}
      />
    </div>
  )
}

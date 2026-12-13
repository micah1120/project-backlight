import { useEffect, useRef, useState } from 'react'

/** Fixed footer under page content; spacer height matches footer for scroll reveal. */
export function useFixedFooterReveal() {
  const footerRef = useRef<HTMLElement>(null)
  const [footerHeight, setFooterHeight] = useState(0)

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return

    const measure = () => {
      setFooterHeight(footer.offsetHeight)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(footer)

    return () => {
      ro.disconnect()
    }
  }, [])

  return { footerRef, footerHeight }
}
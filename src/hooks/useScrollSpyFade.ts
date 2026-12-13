import { useEffect, useRef } from 'react'

/** Fade list items in one by one each time they enter the viewport. */
export function useScrollSpyFade<T extends HTMLElement>(
  staggerMs = 200,
  revision: unknown = 0,
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return

    const items = [...root.children] as HTMLElement[]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      items.forEach((item) => item.classList.add('is-in'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              items.indexOf(a.target as HTMLElement) -
              items.indexOf(b.target as HTMLElement),
          )

        entering.forEach((entry, index) => {
          const item = entry.target as HTMLElement
          item.style.transitionDelay = `${index * staggerMs}ms`
          item.classList.add('is-in')
        })

        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) continue
          const item = entry.target as HTMLElement
          item.style.transitionDelay = '0ms'
          item.classList.remove('is-in')
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: [0, 0.35] },
    )

    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [staggerMs, revision])

  return ref
}

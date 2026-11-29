import { useEffect, useState } from 'react'

export function ScrollTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed right-5 bottom-[78px] z-30 flex size-9 items-center justify-center bg-black text-white hover:bg-[#333] xl:right-9 xl:bottom-[86px] xl:size-[42px]"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
        <path d="M7 3.2 2.2 8.4h9.6L7 3.2Z" fill="currentColor" />
      </svg>
    </button>
  )
}

import { useEffect, useRef, useState } from 'react'

type SignaturePadProps = {
  onChange: (dataUrl: string) => void
}

export function SignaturePad({ onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [empty, setEmpty] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const ratio = window.devicePixelRatio || 1
      const { width } = canvas.getBoundingClientRect()
      const height = 160
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.scale(ratio, ratio)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 2.2
      ctx.strokeStyle = '#111'
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  const pointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (event.type === 'pointerdown') {
      drawing.current = true
      canvas.setPointerCapture(event.pointerId)
      ctx.beginPath()
      ctx.moveTo(x, y)
      return
    }

    if (event.type === 'pointermove' && drawing.current) {
      ctx.lineTo(x, y)
      ctx.stroke()
      return
    }

    if (event.type === 'pointerup' || event.type === 'pointercancel') {
      drawing.current = false
      setEmpty(false)
      onChange(canvas.toDataURL('image/png'))
    }
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const ratio = window.devicePixelRatio || 1
    ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio)
    setEmpty(true)
    onChange('')
  }

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
        Draw your signature
      </p>
      <canvas
        ref={canvasRef}
        className="mt-2 h-40 w-full cursor-crosshair rounded-xl border border-[#ddd] bg-white touch-none"
        onPointerDown={pointer}
        onPointerMove={pointer}
        onPointerUp={pointer}
        onPointerCancel={pointer}
        aria-label="Signature pad"
      />
      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-[#999]">
          {empty ? 'Sign with your pointer or finger' : 'Signature captured'}
        </p>
        <button
          type="button"
          onClick={clear}
          className="text-xs font-semibold tracking-wide text-black uppercase underline underline-offset-4"
        >
          Clear
        </button>
      </div>
    </div>
  )
}
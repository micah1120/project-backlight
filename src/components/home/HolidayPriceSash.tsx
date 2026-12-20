import { cn } from '@/lib/utils'

const LIGHTS = [
  '#e23d3d',
  '#1f8a4c',
  '#f0d078',
  '#fff6d8',
  '#3aa0c8',
] as const

/** Diagonal corner ribbon. Parent must be position relative and overflow hidden. */
export function HolidayPriceSash({
  className,
  offer = '50% off',
  detail = 'Ends 1/11',
  tone = 'christmas',
}: {
  className?: string
  offer?: string
  detail?: string
  tone?: 'christmas' | 'new-year'
}) {
  const newYear = tone === 'new-year'
  return (
    <div
      className={cn(
        'pointer-events-none absolute top-0 left-0 z-30 size-52 overflow-hidden sm:size-64',
        className,
      )}
      aria-hidden
    >
      <div
        className={cn(
          'absolute top-11 -left-16 w-72 -rotate-45 border-y-2 border-[#e7c56a] py-2 text-center shadow-[0_2px_10px_rgba(0,0,0,0.28)] sm:top-14 sm:-left-20 sm:w-80 sm:py-2.5',
          newYear ? 'bg-[#121a33]' : 'bg-[#7a1c1c]',
        )}
        style={{
          backgroundImage: newYear
            ? 'radial-gradient(circle, rgba(231,197,106,0.7) 0.6px, transparent 0.85px)'
            : 'radial-gradient(circle, rgba(255,255,255,0.22) 0.7px, transparent 0.8px)',
          backgroundSize: '9px 9px',
        }}
      >
        <span className="absolute inset-x-2 top-0.5 h-px bg-[#f8e7b5]/80" />
        <span className="absolute inset-x-2 bottom-0.5 h-px bg-[#f8e7b5]/80" />
        <p className="relative text-sm font-semibold tracking-[0.16em] text-[#f8e7b5] uppercase sm:text-base">
          {offer}
        </p>
        <p className="relative mt-0.5 text-[11px] tracking-[0.14em] text-white uppercase sm:text-xs">
          {detail}
        </p>
      </div>
    </div>
  )
}

function HungOrnament({
  color,
  band,
  className,
  duration,
}: {
  color: string
  band: string
  className?: string
  duration: string
}) {
  return (
    <div
      className={cn('ornament-sway absolute flex flex-col items-center', className)}
      style={{ animationDuration: duration }}
    >
      <span className="w-px flex-1 bg-[#c6a15a]" />
      <svg viewBox="0 0 80 96" className="w-16 drop-shadow-[0_8px_10px_rgba(0,0,0,0.28)] sm:w-20">
        <path d="M40 2v10" stroke="#e7c56a" strokeWidth="2" />
        <rect x="32" y="10" width="16" height="7" rx="1.5" fill="#e7c56a" />
        <path d="M28 17h24c-1 4-5 7-12 7s-11-3-12-7Z" fill="#c9a24a" />
        <circle cx="40" cy="58" r="30" fill={color} />
        <ellipse cx="40" cy="50" rx="22" ry="6" fill={band} opacity="0.95" />
        <ellipse cx="28" cy="46" rx="7" ry="11" fill="#fff" opacity="0.28" />
      </svg>
    </div>
  )
}

/** Lights and two hanging ornaments across the top of a banner. */
export function ChristmasBannerFlare() {
  const bulbs = Array.from({ length: 24 }, (_, index) => {
    const t = index / 23
    return {
      x: t * 100,
      y: 16 + Math.sin(index * 0.9) * 11 + (index % 2) * 4,
      color: LIGHTS[index % LIGHTS.length],
    }
  })

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-44 sm:h-52" aria-hidden>
      <svg
        className="absolute inset-x-0 top-0 h-16 w-full sm:h-20"
        viewBox="0 0 1200 90"
        preserveAspectRatio="none"
      >
        <path
          d="M0 22 C 90 48, 150 8, 250 28 S 420 52, 520 24 S 700 8, 820 30 S 980 54, 1200 20"
          fill="none"
          stroke="#2c2418"
          strokeWidth="2.5"
        />
      </svg>
      {bulbs.map((bulb) => (
        <span
          key={`${bulb.x}-${bulb.color}`}
          className="absolute size-2 rounded-full sm:size-2.5"
          style={{
            left: `${bulb.x}%`,
            top: bulb.y,
            background: bulb.color,
            boxShadow: `0 0 8px 2px ${bulb.color}`,
          }}
        />
      ))}
      <HungOrnament
        color="#1f6b45"
        band="#e7c56a"
        duration="5.2s"
        className="top-8 left-[30%] h-32 sm:top-10 sm:left-[33%] sm:h-40"
      />
      <HungOrnament
        color="#8f1d2c"
        band="#f4f0e6"
        duration="6.4s"
        className="top-9 left-[62%] h-24 sm:top-11 sm:left-[69%] sm:h-28"
      />
    </div>
  )
}

const CONFETTI = [
  { left: '4%', delay: '0s', duration: '3.6s', color: '#f0d078', wide: false },
  { left: '11%', delay: '0.8s', duration: '4.4s', color: '#fff6d8', wide: true },
  { left: '18%', delay: '1.5s', duration: '3.9s', color: '#7eb6ff', wide: false },
  { left: '26%', delay: '0.3s', duration: '4.8s', color: '#e23d3d', wide: true },
  { left: '33%', delay: '1.9s', duration: '3.7s', color: '#f8e7b5', wide: false },
  { left: '41%', delay: '0.6s', duration: '4.2s', color: '#fff', wide: true },
  { left: '48%', delay: '1.2s', duration: '3.5s', color: '#f0d078', wide: false },
  { left: '55%', delay: '2.1s', duration: '4.6s', color: '#7eb6ff', wide: true },
  { left: '63%', delay: '0.4s', duration: '3.8s', color: '#e23d3d', wide: false },
  { left: '71%', delay: '1.7s', duration: '4.3s', color: '#fff6d8', wide: true },
  { left: '78%', delay: '0.9s', duration: '3.4s', color: '#f8e7b5', wide: false },
  { left: '86%', delay: '2.4s', duration: '4.7s', color: '#fff', wide: true },
  { left: '93%', delay: '1.1s', duration: '3.9s', color: '#7eb6ff', wide: false },
  { left: '15%', delay: '2.6s', duration: '4.1s', color: '#f0d078', wide: true },
  { left: '37%', delay: '2.8s', duration: '3.6s', color: '#e23d3d', wide: false },
  { left: '67%', delay: '2.2s', duration: '4.5s', color: '#f8e7b5', wide: true },
  { left: '82%', delay: '0.2s', duration: '4s', color: '#fff6d8', wide: false },
] as const

const BURSTS = [
  { left: '22%', top: '0.35rem', color: '#f0d078', delay: '0s' },
  { left: '48%', top: '0.15rem', color: '#fff6d8', delay: '1.1s' },
  { left: '74%', top: '0.55rem', color: '#9ec8ff', delay: '0.55s' },
] as const

function FireworkBurst({
  color,
  delay,
}: {
  color: string
  delay: string
}) {
  const rays = Array.from({ length: 14 }, (_, index) => {
    const angle = (index / 14) * Math.PI * 2
    const reach = index % 2 === 0 ? 30 : 18
    return {
      x2: 40 + Math.cos(angle) * reach,
      y2: 40 + Math.sin(angle) * reach,
    }
  })

  return (
    <svg
      viewBox="0 0 80 80"
      className="ny-burst size-16 drop-shadow-[0_0_10px_currentColor] sm:size-24"
      style={{ color, ['--ny-delay' as string]: delay }}
      aria-hidden
    >
      {rays.map((ray) => (
        <line
          key={`${ray.x2}-${ray.y2}`}
          x1="40"
          y1="40"
          x2={ray.x2}
          y2={ray.y2}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}
      <circle cx="40" cy="40" r="2.4" fill="currentColor" />
    </svg>
  )
}

/** Confetti and fireworks along the top of a banner. */
export function NewYearBannerFlare() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-40 overflow-hidden sm:h-48" aria-hidden>
      {BURSTS.map((burst) => (
        <span key={burst.left} className="absolute" style={{ left: burst.left, top: burst.top }}>
          <FireworkBurst color={burst.color} delay={burst.delay} />
        </span>
      ))}
      {CONFETTI.map((piece) => (
        <span
          key={`${piece.left}-${piece.delay}`}
          className={cn('ny-confetti absolute top-0', piece.wide ? 'h-3 w-2' : 'size-2 rounded-full')}
          style={{
            left: piece.left,
            background: piece.color,
            ['--ny-delay' as string]: piece.delay,
            ['--ny-duration' as string]: piece.duration,
          }}
        />
      ))}
    </div>
  )
}

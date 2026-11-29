import { cn } from '@/lib/utils'

type PageBannerProps = {
  eyebrow: string
  title: string
  variant?: 'default' | 'inverse'
}

export function PageBanner({
  eyebrow,
  title,
  variant = 'default',
}: PageBannerProps) {
  const inverse = variant === 'inverse'

  return (
    <section
      className={cn(
        'px-6 pt-10 pb-10 text-center md:pt-14 md:pb-14',
        inverse && 'bg-black text-white',
      )}
    >
      <p
        className={cn(
          'font-display text-sm font-bold tracking-[0.22em] uppercase',
          inverse ? 'text-white/85' : 'text-black',
        )}
      >
        {eyebrow}
      </p>
      <h1
        className={cn(
          'font-heading mt-4 text-4xl md:text-5xl',
          inverse ? 'text-white' : 'text-black',
        )}
      >
        {title}
      </h1>
    </section>
  )
}

import { cn } from 'cn'

const jumboBase =
  'flex h-[75px] w-full items-center justify-center gap-2 text-xs font-semibold tracking-[0.22em] uppercase transition-colors disabled:opacity-60'

export const jumboButtonClass = cn(
  jumboBase,
  'bg-black text-white hover:bg-[#7a7a7a]',
)

export const jumboButtonOutlineClass = cn(
  jumboBase,
  'border border-black bg-transparent text-black hover:bg-black hover:text-white',
)

export function jumboButtonClassName(...inputs: Parameters<typeof cn>) {
  return cn(jumboButtonClass, ...inputs)
}

export function jumboButtonOutlineClassName(...inputs: Parameters<typeof cn>) {
  return cn(jumboButtonOutlineClass, ...inputs)
}
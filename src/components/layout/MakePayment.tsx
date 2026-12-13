import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { useClientProjectSearch } from '@/components/layout/ClientProjectSearch'
import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { clientProjectToPaymentPreset } from '@/lib/clientProjectPayment'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { createReceiptId } from '@/lib/receipts'
import {
  StripeCheckoutError,
  startStripeCheckout,
} from '@/lib/stripeCheckout'

const paymentSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  phone: z.string().trim().min(1, 'Phone is required'),
  email: z.email({ message: 'Enter a valid email' }),
  projectTitle: z.string().trim().min(1, 'Project title is required'),
  amount: z
    .string()
    .trim()
    .min(1, 'Enter an amount')
    .refine((value) => {
      const num = Number(value.replace(/,/g, ''))
      return Number.isFinite(num) && num > 0
    }, 'Enter an amount greater than 0'),
})

type PaymentValues = z.infer<typeof paymentSchema>

const emptyValues: PaymentValues = {
  name: '',
  phone: '',
  email: '',
  projectTitle: '',
  amount: '0',
}

export type PaymentPreset = Partial<PaymentValues> & {
  paymentLabel?: string
  quoteTotal?: number
  amountPaid?: number
  projectId?: string
  /** `retainer` collects the amount due to start. `balance` collects what is still owed. */
  amountKind?: 'balance' | 'retainer'
}

type AccountBalance = {
  quoteTotal: number
  amountPaid: number
}

type MakePaymentContextValue = {
  /** Opens project search first, unless a full preset is passed (e.g. after signing). */
  openPayment: (preset?: PaymentPreset) => void
  openPaymentLookup: () => void
  isOpen: boolean
}

const MakePaymentContext = createContext<MakePaymentContextValue | null>(null)

export function useMakePayment() {
  const value = useContext(MakePaymentContext)
  if (!value) {
    throw new Error('useMakePayment must be used within MakePaymentProvider')
  }
  return value
}

const fieldClass =
  'w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black'

function paymentPresetReady(preset?: PaymentPreset) {
  if (!preset) return false
  return Boolean(
    preset.name?.trim() &&
      preset.phone?.trim() &&
      preset.email?.trim() &&
      preset.projectTitle?.trim() &&
      preset.amount?.trim(),
  )
}

export function MakePaymentProvider({ children }: { children: ReactNode }) {
  const { openClientProjectSearch } = useClientProjectSearch()
  const [open, setOpen] = useState(false)
  const overlayRef = useModalOverlayScrollReset(open)
  const [balance, setBalance] = useState<AccountBalance | null>(null)
  const [amountKind, setAmountKind] = useState<'balance' | 'retainer'>('balance')
  const paymentLabelRef = useRef('Project payment')
  const projectIdRef = useRef('')
  const titleId = useId()
  const form = useForm<PaymentValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: emptyValues,
  })

  const openPaymentForm = useCallback((preset?: PaymentPreset) => {
    const {
      paymentLabel,
      quoteTotal,
      amountPaid,
      projectId,
      amountKind: kind,
      ...fields
    } = preset ?? {}
    paymentLabelRef.current = paymentLabel?.trim() || 'Project payment'
    projectIdRef.current = projectId?.trim() || ''
    setAmountKind(kind === 'retainer' ? 'retainer' : 'balance')
    setBalance(
      typeof quoteTotal === 'number'
        ? { quoteTotal, amountPaid: amountPaid ?? 0 }
        : null,
    )
    form.reset({ ...emptyValues, ...fields })
    setOpen(true)
  }, [form])

  const openPaymentLookup = useCallback(() => {
    openClientProjectSearch({
      intent: 'payment',
      onSelect: (project) => {
        openPaymentForm(clientProjectToPaymentPreset(project))
      },
    })
  }, [openClientProjectSearch, openPaymentForm])

  const openPayment = useCallback(
    (preset?: PaymentPreset) => {
      if (paymentPresetReady(preset)) {
        openPaymentForm(preset)
        return
      }
      openPaymentLookup()
    },
    [openPaymentForm, openPaymentLookup],
  )

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onSubmit = form.handleSubmit(async (values) => {
    const amount = Number(values.amount.replace(/,/g, ''))
    const receiptId = createReceiptId('payment')
    const pending = {
      receiptId,
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      projectTitle: values.projectTitle.trim(),
      amount,
      paymentLabel: paymentLabelRef.current,
      projectId: projectIdRef.current || undefined,
    }

    try {
      await startStripeCheckout(pending)
    } catch (error) {
      const message =
        error instanceof StripeCheckoutError
          ? error.message
          : 'Could not open secure checkout.'
      toast.error(message)
      if (error instanceof StripeCheckoutError && error.status === 500) {
        toast.message(
          'If you are running Vite only, use `npx vercel dev` so /api routes are available.',
        )
      }
    }
  })

  const amount = form.watch('amount')

  const onAmountChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d.]/g, '')
    const parts = cleaned.split('.')
    const normalized =
      parts.length > 1
        ? `${parts[0]}.${parts.slice(1).join('').slice(0, 2)}`
        : parts[0]
    form.setValue('amount', normalized, {
      shouldValidate: true,
    })
  }

  return (
    <MakePaymentContext.Provider
      value={{ openPayment, openPaymentLookup, isOpen: open }}
    >
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[85] overflow-y-auto overscroll-contain bg-black/55"
            >
              <button
                type="button"
                aria-label="Close payment"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={() => setOpen(false)}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 mb-8 w-full max-w-lg rounded-2xl bg-white px-6 py-8 text-[#666] shadow-[0_20px_50px_rgba(0,0,0,0.18)] sm:px-10 sm:py-10"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>

                <h2
                  id={titleId}
                  className="font-heading pr-8 text-center text-3xl text-black sm:text-4xl"
                >
                  Make a payment
                </h2>
                <p className="mt-3 text-center text-sm leading-7">
                  Confirm your project and amount, then continue to Stripe. You
                  can change the amount if you are paying the project retainer
                  or a later balance.
                </p>

                <form onSubmit={onSubmit} className="mt-8 space-y-4">
                  <label className="block">
                    <span className="sr-only">Name</span>
                    <input
                      placeholder="Name"
                      autoComplete="name"
                      className={fieldClass}
                      {...form.register('name')}
                    />
                    {form.formState.errors.name ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.name.message}
                      </span>
                    ) : null}
                  </label>
                  <label className="block">
                    <span className="sr-only">Phone</span>
                    <input
                      placeholder="Phone"
                      autoComplete="tel"
                      className={fieldClass}
                      {...form.register('phone')}
                    />
                    {form.formState.errors.phone ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.phone.message}
                      </span>
                    ) : null}
                  </label>
                  <label className="block">
                    <span className="sr-only">Email</span>
                    <input
                      type="email"
                      placeholder="Email"
                      autoComplete="email"
                      className={fieldClass}
                      {...form.register('email')}
                    />
                    {form.formState.errors.email ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.email.message}
                      </span>
                    ) : null}
                  </label>
                  <label className="block">
                    <span className="sr-only">Project title</span>
                    <input
                      placeholder="Project title"
                      className={fieldClass}
                      {...form.register('projectTitle')}
                    />
                    {form.formState.errors.projectTitle ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.projectTitle.message}
                      </span>
                    ) : null}
                  </label>

                  <div className="flex flex-col items-center gap-2 border-t border-[#eee] pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        openPaymentLookup()
                      }}
                      className="text-xs font-semibold tracking-wide text-[#7a7a7a] uppercase underline underline-offset-4"
                    >
                      Look up a different project
                    </button>
                  </div>

                  {balance ? (
                    <div className="mt-6 space-y-1 text-center text-sm text-[#666]">
                      <p>
                        Total{' '}
                        <span className="font-semibold text-black">
                          {formatUsd(balance.quoteTotal)}
                        </span>
                      </p>
                      <p>
                        Paid{' '}
                        <span className="font-semibold text-black">
                          {formatUsd(balance.amountPaid)}
                        </span>
                      </p>
                      {isPaidUp(balance) ? (
                        <p className="pt-3 font-display text-2xl font-bold text-black">
                          Paid up!
                        </p>
                      ) : amountKind === 'retainer' ? (
                        <p>
                          Owed{' '}
                          <span className="font-semibold text-black">
                            {formatUsd(balanceOwed(balance))}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <JumboAmountInput
                    label={
                      balance && isPaidUp(balance)
                        ? 'Amount'
                        : amountKind === 'retainer'
                          ? 'Retainer'
                          : balance
                            ? 'Owed'
                            : 'Amount'
                    }
                    hideLabel={Boolean(balance && isPaidUp(balance))}
                    value={amount}
                    onChange={onAmountChange}
                    error={form.formState.errors.amount?.message}
                  />

                  <button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    className={jumboButtonClassName('mt-6')}
                  >
                    {form.formState.isSubmitting
                      ? 'Opening Stripe…'
                      : 'Continue to secure checkout'}
                  </button>
                  <p className="text-center text-xs leading-5 text-[#999]">
                    Payments are processed by Stripe. I don&apos;t store card
                    numbers on this site.
                  </p>
                </form>
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </MakePaymentContext.Provider>
  )
}

function formatAmountDisplay(value: string) {
  if (!value) return ''
  if (value === '0') return '0'
  const [whole, fraction] = value.split('.')
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction !== undefined ? `${withCommas}.${fraction}` : withCommas
}

function balanceOwed(balance: AccountBalance) {
  return Math.max(
    0,
    Math.round((balance.quoteTotal - balance.amountPaid) * 100) / 100,
  )
}

function isPaidUp(balance: AccountBalance) {
  return balanceOwed(balance) <= 0
}

function formatUsd(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function JumboAmountInput({
  label,
  hideLabel = false,
  value,
  onChange,
  error,
}: {
  label: string
  hideLabel?: boolean
  value: string
  onChange: (raw: string) => void
  error?: string
}) {
  return (
    <h3 className={label === 'Amount' && !hideLabel ? 'mt-6' : 'mt-4'}>
      <span
        className={
          hideLabel
            ? 'sr-only'
            : 'block text-[11px] font-semibold tracking-[0.16em] text-black uppercase'
        }
      >
        {label}
      </span>
      <div className="relative mt-3 border-b-4 border-black pb-1">
        <span
          className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 font-display text-4xl font-bold text-black sm:text-5xl md:text-6xl"
          aria-hidden
        >
          $
        </span>
        <input
          type="text"
          inputMode="decimal"
          aria-label="Payment amount"
          value={formatAmountDisplay(value)}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            const raw = value.replace(/,/g, '')
            if (raw === '0') onChange('')
          }}
          onBlur={() => {
            const raw = value.replace(/,/g, '')
            if (raw === '') onChange('0')
          }}
          className="w-full bg-transparent py-1 pr-2 pl-9 text-center font-display text-4xl font-bold text-black outline-none sm:pl-10 sm:text-5xl md:text-6xl lg:text-7xl"
        />
      </div>
      {error ? (
        <span className="mt-2 block text-center text-xs text-red-700">
          {error}
        </span>
      ) : null}
    </h3>
  )
}
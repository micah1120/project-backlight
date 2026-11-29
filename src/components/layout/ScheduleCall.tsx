import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { serviceTypes, type ServiceType } from '@/data/serviceKinds'
import { cn } from '@/lib/utils'

export type { ServiceType } from '@/data/serviceKinds'

const times = ['9:00 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM']

const scheduleSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.email({ message: 'Enter a valid email' }),
  service: z
    .string()
    .refine(
      (value) => (serviceTypes as readonly string[]).includes(value),
      'Choose a service type',
    ),
  date: z.string().min(1, 'Choose a day'),
  time: z.string().min(1, 'Choose a time'),
  question: z.string().trim().min(1, 'Add a general question'),
})

type ScheduleValues = z.infer<typeof scheduleSchema>

type ScheduleCallContextValue = {
  openSchedule: (service?: ServiceType) => void
}

const ScheduleCallContext = createContext<ScheduleCallContextValue | null>(
  null,
)

export function useScheduleCall() {
  const value = useContext(ScheduleCallContext)
  if (!value) {
    throw new Error('useScheduleCall must be used within ScheduleCallProvider')
  }
  return value
}

function upcomingWeekdays(count: number) {
  const dates: { value: string; weekday: string; label: string }[] = []
  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)

  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1)
    const day = cursor.getDay()
    if (day === 0 || day === 6) continue
    const value = cursor.toISOString().slice(0, 10)
    dates.push({
      value,
      weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
      label: cursor.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    })
  }

  return dates
}

const emptyValues: ScheduleValues = {
  name: '',
  email: '',
  service: '',
  date: '',
  time: '',
  question: '',
}

export function ScheduleCallProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const days = useMemo(() => upcomingWeekdays(6), [])
  const form = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: emptyValues,
  })

  const openSchedule = (service?: ServiceType) => {
    form.reset({ ...emptyValues, service: service ?? '' })
    setOpen(true)
  }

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
    await new Promise((resolve) => setTimeout(resolve, 350))
    const day = days.find((item) => item.value === values.date)
    toast.success('Call booked', {
      description: `${day?.weekday ?? ''} ${day?.label ?? values.date} at ${values.time}. We'll reply at ${values.email}.`,
    })
    setOpen(false)
    form.reset(emptyValues)
  })

  const selectedService = form.watch('service')
  const selectedDate = form.watch('date')
  const selectedTime = form.watch('time')

  return (
    <ScheduleCallContext.Provider value={{ openSchedule }}>
      {children}
      {open
        ? createPortal(
            <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/55 px-4 py-8 sm:items-center">
              <button
                type="button"
                aria-label="Close schedule"
                className="absolute inset-0 cursor-default"
                onMouseDown={() => setOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 w-full max-w-lg bg-white px-6 py-7 text-[#666] sm:px-8"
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
                  className="font-heading pr-8 text-3xl text-black"
                >
                  Schedule a call
                </h2>
                <p className="mt-2 text-sm leading-6">
                  A 30-minute call, Pacific time. Pick the kind of site and
                  tell us the question you want to start with.
                </p>

                <form onSubmit={onSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="sr-only">Name</span>
                      <input
                        placeholder="Name"
                        autoComplete="name"
                        autoFocus
                        className="w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                        {...form.register('name')}
                      />
                      {form.formState.errors.name ? (
                        <span className="mt-1 block text-xs text-red-700">
                          {form.formState.errors.name.message}
                        </span>
                      ) : null}
                    </label>
                    <label className="block">
                      <span className="sr-only">Email</span>
                      <input
                        type="email"
                        placeholder="Email"
                        autoComplete="email"
                        className="w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                        {...form.register('email')}
                      />
                      {form.formState.errors.email ? (
                        <span className="mt-1 block text-xs text-red-700">
                          {form.formState.errors.email.message}
                        </span>
                      ) : null}
                    </label>
                  </div>

                  <fieldset>
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Service type
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {serviceTypes.map((service) => (
                        <button
                          key={service}
                          type="button"
                          aria-pressed={selectedService === service}
                          onClick={() =>
                            form.setValue('service', service, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            'cursor-pointer border px-3 py-2.5 text-left text-sm transition-colors',
                            selectedService === service
                              ? 'border-black bg-black text-white'
                              : 'border-[#eee] text-black hover:border-black',
                          )}
                        >
                          {service}
                        </button>
                      ))}
                    </div>
                    {form.formState.errors.service ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.service.message}
                      </span>
                    ) : null}
                  </fieldset>

                  <fieldset>
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Day
                    </legend>
                    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {days.map((day) => (
                        <button
                          key={day.value}
                          type="button"
                          aria-pressed={selectedDate === day.value}
                          onClick={() =>
                            form.setValue('date', day.value, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            'cursor-pointer border px-1 py-2 text-center transition-colors',
                            selectedDate === day.value
                              ? 'border-black bg-black text-white'
                              : 'border-[#eee] text-black hover:border-black',
                          )}
                        >
                          <span className="block text-[10px] tracking-[0.12em] uppercase">
                            {day.weekday}
                          </span>
                          <span className="mt-0.5 block text-xs">{day.label}</span>
                        </button>
                      ))}
                    </div>
                    {form.formState.errors.date ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.date.message}
                      </span>
                    ) : null}
                  </fieldset>

                  <fieldset>
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Time
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {times.map((time) => (
                        <button
                          key={time}
                          type="button"
                          aria-pressed={selectedTime === time}
                          onClick={() =>
                            form.setValue('time', time, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            'cursor-pointer border px-2 py-2 text-center text-xs transition-colors',
                            selectedTime === time
                              ? 'border-black bg-black text-white'
                              : 'border-[#eee] text-black hover:border-black',
                          )}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                    {form.formState.errors.time ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.time.message}
                      </span>
                    ) : null}
                  </fieldset>

                  <label className="block">
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      General question
                    </span>
                    <textarea
                      rows={3}
                      placeholder="What do you want to talk through?"
                      className="mt-2 w-full resize-y border-0 border-b border-[#ddd] bg-transparent py-2 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                      {...form.register('question')}
                    />
                    {form.formState.errors.question ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.question.message}
                      </span>
                    ) : null}
                  </label>

                  <button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    className="bg-black px-6 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#7a7a7a] disabled:opacity-60"
                  >
                    {form.formState.isSubmitting ? 'Booking…' : 'Book the call'}
                  </button>
                </form>
              </div>
            </div>,
            document.body,
          )
        : null}
    </ScheduleCallContext.Provider>
  )
}

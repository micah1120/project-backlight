import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, ChevronLeft, ChevronRight, Phone, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import {
  formatStudioUsd,
  studioCardClass,
} from '@/components/dashboard/dashboardUi'
import { DeleteCallDialog } from '@/components/dashboard/DeleteCallDialog'
import { EditCallDialog } from '@/components/dashboard/EditCallDialog'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import {
  createStudioCall,
  deleteStudioCall,
  fetchStudioCalls,
  formatCallDayHeading,
  groupAppointmentsByDate,
  updateStudioCall,
  type StudioCallAppointment,
  type StudioCallPatch,
} from '@/lib/studioCalls'
import { cn } from '@/lib/utils'

function monthStart(isoYear: number, isoMonth: number) {
  return `${isoYear}-${String(isoMonth).padStart(2, '0')}-01`
}

function parseMonth(cursor: string) {
  const [y, m] = cursor.split('-').map(Number)
  return { year: y ?? new Date().getFullYear(), month: m ?? 1 }
}

type CallCardProps = {
  appointment: StudioCallAppointment
  onEdit: (appointment: StudioCallAppointment) => void
  onDelete: (appointment: StudioCallAppointment) => void
}

function CallCard({ appointment, onEdit, onDelete }: CallCardProps) {
  return (
    <article
      className={cn(
        studioCardClass,
        'relative border-l-4 border-l-black py-4',
      )}
    >
      <div className="absolute top-3 right-3 flex gap-1">
        <button
          type="button"
          aria-label={`Edit call with ${appointment.name}`}
          onClick={() => onEdit(appointment)}
          className="rounded-full border border-[#e5e5e5] p-2 text-[#555] hover:border-black hover:text-black"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label={`Delete call with ${appointment.name}`}
          onClick={() => onDelete(appointment)}
          className="rounded-full border border-[#e5e5e5] p-2 text-[#555] hover:border-red-700 hover:text-red-800"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      <time
        dateTime={`${appointment.callDate}T${appointment.callTime || '00:00'}`}
        className="font-mono text-sm font-semibold text-black"
      >
        {appointment.callTime || 'Time TBD'}
      </time>
      <h3 className="font-heading mt-2 pr-16 text-lg text-black">{appointment.name}</h3>
      <p className="text-sm text-[#666]">{appointment.projectTitle}</p>
      <p className="mt-2 text-xs text-[#888]">{appointment.service}</p>
      <dl className="mt-4 space-y-1 text-sm text-[#666]">
        <div>{appointment.email}</div>
        <div>{appointment.phone || '—'}</div>
        {appointment.quoteTotal != null && appointment.quoteTotal > 0 ? (
          <div className="font-semibold text-black">
            Quote {formatStudioUsd(appointment.quoteTotal)}
          </div>
        ) : null}
      </dl>
      {appointment.comments ? (
        <p className="mt-3 text-xs leading-relaxed text-[#555]">
          {appointment.comments}
        </p>
      ) : null}
      <p className="mt-3 text-[10px] tracking-wide text-[#aaa] uppercase">
        {appointment.source === 'schedule_call'
          ? 'Schedule call form'
          : 'Quote intake'}
      </p>
    </article>
  )
}

export function CallsPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const token = session?.access_token ?? ''

  const now = new Date()
  const [monthCursor, setMonthCursor] = useState(
    monthStart(now.getFullYear(), now.getMonth() + 1),
  )
  const [creating, setCreating] = useState(false)
  const [editTarget, setEditTarget] = useState<StudioCallAppointment | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StudioCallAppointment | null>(
    null,
  )

  const { data, isLoading, error } = useQuery({
    queryKey: ['studio-calls'],
    queryFn: () => fetchStudioCalls(token),
    enabled: Boolean(token),
  })

  const createMutation = useMutation({
    mutationFn: (patch: StudioCallPatch) => createStudioCall(token, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['studio-calls'] })
      void queryClient.invalidateQueries({ queryKey: ['studio-leads'] })
      setCreating(false)
      toast.success('Appointment added')
    },
    onError: () => toast.error('Could not add appointment'),
  })

  const updateMutation = useMutation({
    mutationFn: (input: { id: string; patch: StudioCallPatch }) =>
      updateStudioCall(token, input.id, input.patch),
    onSuccess: (appointment) => {
      queryClient.setQueryData<StudioCallAppointment[]>(
        ['studio-calls'],
        (prev) =>
          (prev ?? []).map((row) =>
            row.submissionId === appointment.submissionId ? appointment : row,
          ),
      )
      setEditTarget(null)
      setMonthCursor(monthStart(
        Number(appointment.callDate.slice(0, 4)),
        Number(appointment.callDate.slice(5, 7)),
      ))
      toast.success('Appointment updated')
    },
    onError: () => toast.error('Could not update appointment'),
  })

  const deleteMutation = useMutation({
    mutationFn: (submissionId: string) => deleteStudioCall(token, submissionId),
    onSuccess: (_data, submissionId) => {
      queryClient.setQueryData<StudioCallAppointment[]>(
        ['studio-calls'],
        (prev) => (prev ?? []).filter((row) => row.submissionId !== submissionId),
      )
      setDeleteTarget(null)
      toast.success('Appointment removed')
    },
    onError: () => toast.error('Could not delete appointment'),
  })

  useEffect(() => {
    if (error instanceof Error && error.message === 'SESSION_EXPIRED') {
      navigate('/login', { replace: true, state: { from: '/dashboard/calls' } })
    }
  }, [error, navigate])

  const { year, month } = parseMonth(monthCursor)

  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const appointmentsInMonth = useMemo(() => {
    const prefix = `${year}-${String(month).padStart(2, '0')}`
    return (data ?? []).filter((row) => row.callDate.startsWith(prefix))
  }, [data, month, year])

  const shiftMonth = (delta: number) => {
    const date = new Date(year, month - 1 + delta, 1)
    setMonthCursor(monthStart(date.getFullYear(), date.getMonth() + 1))
  }

  const upcoming = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return (data ?? []).filter((row) => row.callDate >= today).slice(0, 6)
  }, [data])

  const upcomingIds = useMemo(
    () => new Set(upcoming.map((row) => row.id)),
    [upcoming],
  )

  const appointmentsInMonthDeduped = useMemo(() => {
    return appointmentsInMonth.filter((row) => !upcomingIds.has(row.id))
  }, [appointmentsInMonth, upcomingIds])

  const grouped = useMemo(
    () => groupAppointmentsByDate(appointmentsInMonthDeduped),
    [appointmentsInMonthDeduped],
  )

  const cardActions = {
    onEdit: setEditTarget,
    onDelete: setDeleteTarget,
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Calendar
          </p>
          <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
            Calls & appointments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#666]">
            Discovery calls booked from Build your quote and Schedule a call on
            the site. Add a call, edit the date and contact details, or delete
            it from the calendar.
          </p>
        </div>
        <Button
          type="button"
          className="rounded-full"
          onClick={() => setCreating(true)}
        >
          <Plus className="size-4" aria-hidden />
          Add call
        </Button>
      </header>

      {upcoming.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-display text-sm font-bold tracking-wide text-black uppercase">
            Coming up
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((row) => (
              <li key={row.id}>
                <CallCard appointment={row} {...cardActions} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
            className="rounded-full border border-[#ddd] p-2 hover:border-black"
          >
            <ChevronLeft className="size-4" />
          </button>
          <h2 className="font-display min-w-[10rem] text-center text-lg font-bold text-black">
            {monthLabel}
          </h2>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
            className="rounded-full border border-[#ddd] p-2 hover:border-black"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() =>
            setMonthCursor(monthStart(now.getFullYear(), now.getMonth() + 1))
          }
          className="text-xs font-semibold tracking-wide text-[#666] uppercase underline underline-offset-4"
        >
          Today
        </button>
      </div>

      {isLoading ? (
        <p className="mt-8 text-sm text-[#666]">Loading calendar…</p>
      ) : error && !(error instanceof Error && error.message === 'SESSION_EXPIRED') ? (
        <p className="mt-8 text-sm text-red-800">Could not load appointments.</p>
      ) : grouped.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-[#ddd] bg-white/60 px-6 py-14 text-center">
          <Calendar className="size-8 text-[#bbb]" aria-hidden />
          <p className="mt-4 text-sm text-[#666]">
            No calls booked in {monthLabel}. When a client picks a day and time
            on the quote flow, it appears here.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {grouped.map(([date, items]) => (
            <section key={date}>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-black">
                <Phone className="size-4 text-[#888]" aria-hidden />
                {formatCallDayHeading(date)}
              </h3>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {items.map((appointment) => (
                  <li key={appointment.id}>
                    <CallCard appointment={appointment} {...cardActions} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <EditCallDialog
        open={creating || editTarget != null}
        creating={creating}
        appointment={editTarget}
        saving={creating ? createMutation.isPending : updateMutation.isPending}
        onClose={() => {
          setCreating(false)
          setEditTarget(null)
        }}
        onSave={(patch) => {
          if (creating) {
            createMutation.mutate(patch)
            return
          }
          if (!editTarget) return
          updateMutation.mutate({ id: editTarget.submissionId, patch })
        }}
      />

      <DeleteCallDialog
        open={deleteTarget != null}
        appointment={deleteTarget}
        deleting={deleteMutation.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteMutation.mutate(deleteTarget.submissionId)
        }}
      />
    </div>
  )
}
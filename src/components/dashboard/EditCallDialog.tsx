import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { StudioCallAppointment, StudioCallPatch } from '@/lib/studioCalls'

type EditCallDialogProps = {
  open: boolean
  appointment: StudioCallAppointment | null
  creating?: boolean
  saving: boolean
  onClose: () => void
  onSave: (patch: StudioCallPatch) => void
}

export function EditCallDialog({
  open,
  appointment,
  creating = false,
  saving,
  onClose,
  onSave,
}: EditCallDialogProps) {
  const [callDate, setCallDate] = useState('')
  const [callTime, setCallTime] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [service, setService] = useState('')
  const [comments, setComments] = useState('')

  useEffect(() => {
    if (!open) return
    if (!appointment) {
      setCallDate('')
      setCallTime('')
      setName('')
      setEmail('')
      setPhone('')
      setService('')
      setComments('')
      return
    }
    setCallDate(appointment.callDate)
    setCallTime(appointment.callTime)
    setName(appointment.name)
    setEmail(appointment.email)
    setPhone(appointment.phone)
    setService(appointment.service === '—' ? '' : appointment.service)
    setComments(appointment.comments ?? '')
  }, [open, appointment])

  if (!open || (!appointment && !creating)) return null

  const canSave = Boolean(callDate.trim())

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center">
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-labelledby="edit-call-title"
        aria-modal="true"
      >
        <h3
          id="edit-call-title"
          className="font-display text-lg font-bold text-black"
        >
          {creating ? 'Add appointment' : 'Edit appointment'}
        </h3>
        {appointment ? (
          <p className="mt-1 text-sm text-[#666]">{appointment.projectTitle}</p>
        ) : null}

        <div className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-black">Date</span>
            <Input
              type="date"
              className="mt-1.5 rounded-xl"
              value={callDate}
              onChange={(e) => setCallDate(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-black">Time</span>
            <Input
              className="mt-1.5 rounded-xl"
              value={callTime}
              placeholder="e.g. 9:00 AM"
              onChange={(e) => setCallTime(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-black">Name</span>
            <Input
              className="mt-1.5 rounded-xl"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-black">Email</span>
            <Input
              type="email"
              className="mt-1.5 rounded-xl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-black">Phone</span>
            <Input
              className="mt-1.5 rounded-xl"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-black">Service</span>
            <Input
              className="mt-1.5 rounded-xl"
              value={service}
              onChange={(e) => setService(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-black">Notes</span>
            <textarea
              className="mt-1.5 min-h-[88px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className="rounded-full"
            disabled={!canSave || saving}
            onClick={() =>
              onSave({
                callDate: callDate.trim(),
                callTime: callTime.trim(),
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                service: service.trim(),
                comments: comments.trim(),
              })
            }
          >
            {saving ? 'Saving…' : creating ? 'Add call' : 'Save changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}
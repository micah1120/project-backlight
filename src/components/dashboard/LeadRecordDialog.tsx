import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { StudioLead, StudioLeadInput } from '@/lib/studioLeads'

type LeadRecordDialogProps = {
  open: boolean
  lead: StudioLead | null
  creating: boolean
  saving: boolean
  onClose: () => void
  onSave: (input: StudioLeadInput) => void
}

export function LeadRecordDialog({
  open,
  lead,
  creating,
  saving,
  onClose,
  onSave,
}: LeadRecordDialogProps) {
  const [source, setSource] = useState<'contact' | 'schedule_call'>('contact')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [service, setService] = useState('')
  const [message, setMessage] = useState('')
  const [callDate, setCallDate] = useState('')
  const [callTime, setCallTime] = useState('')

  useEffect(() => {
    if (!open) return
    setSource(lead?.source ?? 'contact')
    setName(lead?.name ?? '')
    setEmail(lead?.email ?? '')
    setPhone(lead?.phone === 'Not provided' ? '' : (lead?.phone ?? ''))
    setBusinessName(lead?.businessName ?? '')
    setService(lead?.serviceType ?? '')
    setMessage(lead?.message ?? '')
    const [date, time] = (lead?.callLabel ?? '').split(' · ')
    setCallDate(/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') ? date : '')
    setCallTime(time ?? '')
  }, [open, lead])

  if (!open) return null

  const isCall = source === 'schedule_call'
  const canSave =
    Boolean(name.trim() || email.trim()) &&
    (!isCall || /^\d{4}-\d{2}-\d{2}$/.test(callDate.trim()))

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center">
      <form
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onSubmit={(event) => {
          event.preventDefault()
          if (!canSave) return
          onSave({
            source,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            businessName: businessName.trim(),
            service: service.trim(),
            message: message.trim(),
            callDate: isCall ? callDate.trim() : undefined,
            callTime: isCall ? callTime.trim() : undefined,
          })
        }}
      >
        <h3 className="font-display text-lg font-bold text-black">
          {creating ? 'Add lead' : 'Edit lead'}
        </h3>
        <div className="mt-6 space-y-4">
          {creating ? (
            <label className="block text-sm">
              <span className="font-semibold text-black">Source</span>
              <select
                className="mt-1.5 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm"
                value={source}
                onChange={(event) =>
                  setSource(event.target.value as 'contact' | 'schedule_call')
                }
              >
                <option value="contact">Contact form</option>
                <option value="schedule_call">Scheduled call</option>
              </select>
            </label>
          ) : null}
          <Field label="Name" value={name} onChange={setName} />
          <Field label="Email" value={email} onChange={setEmail} type="email" />
          <Field label="Phone" value={phone} onChange={setPhone} />
          <Field label="Business" value={businessName} onChange={setBusinessName} />
          {isCall ? (
            <>
              <Field label="Service" value={service} onChange={setService} />
              <Field label="Call date" value={callDate} onChange={setCallDate} type="date" />
              <Field label="Call time" value={callTime} onChange={setCallTime} />
            </>
          ) : null}
          <label className="block text-sm">
            <span className="font-semibold text-black">Message</span>
            <textarea
              className="mt-1.5 min-h-[88px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="rounded-full" disabled={!canSave || saving}>
            {saving ? 'Saving…' : creating ? 'Add lead' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <label className="block text-sm">
      <span className="font-semibold text-black">{label}</span>
      <Input
        type={type}
        className="mt-1.5 rounded-xl"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

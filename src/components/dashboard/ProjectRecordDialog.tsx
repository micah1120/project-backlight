import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { StudioClientCreateInput } from '@/lib/studioClient'
import type { StudioDashboardClient } from '@/lib/studioDashboard'

type ProjectRecordDialogProps = {
  open: boolean
  project: StudioDashboardClient | null
  saving: boolean
  onClose: () => void
  onSave: (input: StudioClientCreateInput) => void
}

export function ProjectRecordDialog({
  open,
  project,
  saving,
  onClose,
  onSave,
}: ProjectRecordDialogProps) {
  const [projectTitle, setProjectTitle] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [serviceType, setServiceType] = useState('')
  const [quote, setQuote] = useState('')

  useEffect(() => {
    if (!open) return
    setProjectTitle(project?.projectTitle ?? '')
    setName(project?.name ?? '')
    setEmail(project?.email ?? '')
    setPhone(project?.phone ?? '')
    setBusinessName(project?.businessName ?? '')
    setServiceType(project?.serviceType ?? '')
    setQuote(project ? String(project.quoteTotal ?? '') : '')
  }, [open, project])

  if (!open) return null

  const quoteTotal = quote.trim() === '' ? 0 : Number(quote)
  const canSave =
    Boolean(projectTitle.trim() && email.trim()) && Number.isFinite(quoteTotal)

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center">
      <form
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onSubmit={(event) => {
          event.preventDefault()
          if (!canSave) return
          onSave({
            projectTitle: projectTitle.trim(),
            email: email.trim(),
            name: name.trim(),
            phone: phone.trim(),
            businessName: businessName.trim(),
            serviceType: serviceType.trim(),
            quoteTotal,
          })
        }}
      >
        <h3 className="font-display text-lg font-bold text-black">
          {project ? 'Edit project' : 'Add project'}
        </h3>
        <div className="mt-6 space-y-4">
          <Field label="Project title" value={projectTitle} onChange={setProjectTitle} />
          <Field label="Client name" value={name} onChange={setName} />
          <Field label="Email" value={email} onChange={setEmail} type="email" />
          <Field label="Phone" value={phone} onChange={setPhone} />
          <Field label="Business" value={businessName} onChange={setBusinessName} />
          <Field label="Service" value={serviceType} onChange={setServiceType} />
          <Field label="Quote" value={quote} onChange={setQuote} type="number" />
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="rounded-full" disabled={!canSave || saving}>
            {saving ? 'Saving…' : project ? 'Save changes' : 'Add project'}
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

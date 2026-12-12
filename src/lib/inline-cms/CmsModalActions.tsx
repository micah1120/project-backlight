import { Save } from 'lucide-react'

import { cn } from '@/lib/utils'

export function CmsModalActions({
  accentButton,
  saving,
  saveDisabled,
  onCancel,
  onSave,
  saveLabel = 'Save & Publish',
}: {
  accentButton: string
  saving: boolean
  saveDisabled?: boolean
  onCancel: () => void
  onSave: () => void
  saveLabel?: string
}) {
  const disabled = saving || saveDisabled

  return (
    <div className="mt-6 flex gap-3">
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 rounded-full border border-[#e2e8f0] py-3 text-sm font-semibold text-[#334155] hover:bg-[#f8fafc]"
      >
        Cancel
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onSave}
        className={cn(
          'flex flex-[1.2] items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          accentButton,
        )}
      >
        <Save className="size-4" strokeWidth={2} aria-hidden />
        {saving ? 'Publishing…' : saveLabel}
      </button>
    </div>
  )
}
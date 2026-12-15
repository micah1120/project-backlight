import { Button } from '@/components/ui/button'
import type { StudioCallAppointment } from '@/lib/studioCalls'

type DeleteCallDialogProps = {
  open: boolean
  appointment: StudioCallAppointment | null
  deleting: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteCallDialog({
  open,
  appointment,
  deleting,
  onClose,
  onConfirm,
}: DeleteCallDialogProps) {
  if (!open || !appointment) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center">
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-labelledby="delete-call-title"
        aria-modal="true"
      >
        <h3
          id="delete-call-title"
          className="font-display text-lg font-bold text-black"
        >
          Remove this appointment?
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#666]">
          <span className="font-semibold text-black">{appointment.callLabel}</span>{' '}
          with {appointment.name} will be deleted from studio submissions. The
          client&apos;s quote project (if any) is not removed.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" disabled={deleting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="rounded-full"
            disabled={deleting}
            onClick={() => onConfirm()}
          >
            {deleting ? 'Deleting…' : 'Delete appointment'}
          </Button>
        </div>
      </div>
    </div>
  )
}
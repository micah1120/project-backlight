import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  matchesProjectDeleteConfirm,
  projectDeleteConfirmPhrase,
} from '@/lib/projectDeleteConfirm'

type DeleteProjectDialogProps = {
  open: boolean
  projectId: string
  projectTitle: string
  deleting: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteProjectDialog({
  open,
  projectId,
  projectTitle,
  deleting,
  onClose,
  onConfirm,
}: DeleteProjectDialogProps) {
  const [typed, setTyped] = useState('')
  const phrase = projectDeleteConfirmPhrase(projectId)

  useEffect(() => {
    if (open) setTyped('')
  }, [open, projectId])
  const canDelete = matchesProjectDeleteConfirm(typed, projectId)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center">
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-labelledby="delete-project-title"
        aria-modal="true"
      >
        <h3
          id="delete-project-title"
          className="font-display text-lg font-bold text-black"
        >
          Delete this project?
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#666]">
          <span className="font-semibold text-black">{projectTitle}</span>{' '}
          ({projectId}) will be removed from the database. This cannot be undone.
        </p>
        <p className="mt-4 text-sm text-[#666]">
          Type the phrase below exactly (hyphens included):
        </p>
        <p className="mt-2 rounded-xl border border-[#eee] bg-[#fafafa] px-3 py-2 font-mono text-sm font-semibold text-black">
          {phrase}
        </p>
        <Input
          className="mt-3 rounded-xl font-mono text-sm"
          value={typed}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder={phrase}
          onChange={(e) => setTyped(e.target.value)}
        />
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={deleting}
            onClick={() => {
              setTyped('')
              onClose()
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="rounded-full"
            disabled={!canDelete || deleting}
            onClick={() => onConfirm()}
          >
            {deleting ? 'Deleting…' : 'Delete project'}
          </Button>
        </div>
      </div>
    </div>
  )
}
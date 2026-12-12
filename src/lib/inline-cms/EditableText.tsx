import { useState } from 'react'
import { toast } from 'sonner'

import { CmsModal } from '@/lib/inline-cms/CmsModal'
import { CmsModalActions } from '@/lib/inline-cms/CmsModalActions'
import { upsertText } from '@/lib/inline-cms/contentApi'
import { useInlineCmsOptional } from '@/lib/inline-cms/InlineCmsContext'
import { cn } from '@/lib/utils'

type EditableTextProps = {
  contentKey: string
  /** Default copy when nothing is saved yet. */
  defaultValue: string
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3'
  className?: string
}

export function EditableText({
  contentKey,
  defaultValue,
  as: Tag = 'span',
  className,
}: EditableTextProps) {
  const cms = useInlineCmsOptional()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(defaultValue)
  const [saving, setSaving] = useState(false)

  const value = cms ? cms.getText(contentKey, defaultValue) : defaultValue
  const editable = cms?.editMode
  const outline = cms?.config.theme.outline
  const accent = cms?.config.theme.accentButton

  const openEditor = () => {
    if (!editable) return
    setDraft(value)
    setOpen(true)
  }

  const save = async () => {
    if (!cms || draft === value) return
    setSaving(true)
    try {
      await upsertText(cms.client, contentKey, draft)
      await cms.refreshContent()
      toast.success('Published')
      setOpen(false)
    } catch {
      toast.error('Could not save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Tag
        className={cn(
          className,
          editable && 'cursor-pointer rounded-sm px-1 py-0.5 transition-colors',
          editable && outline,
        )}
        onClick={editable ? openEditor : undefined}
        onKeyDown={
          editable
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openEditor()
                }
              }
            : undefined
        }
        role={editable ? 'button' : undefined}
        tabIndex={editable ? 0 : undefined}
      >
        {value}
      </Tag>

      {open && editable && accent ? (
        <CmsModal title="Edit text" onClose={() => setOpen(false)}>
          <textarea
            rows={6}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full resize-y rounded-xl border border-[#e2e8f0] px-4 py-3 text-sm text-[#0f172a] outline-none focus:border-[#1e3a5f]"
          />
          <CmsModalActions
            accentButton={accent}
            saving={saving}
            saveDisabled={draft === value}
            onCancel={() => setOpen(false)}
            onSave={() => void save()}
          />
        </CmsModal>
      ) : null}
    </>
  )
}
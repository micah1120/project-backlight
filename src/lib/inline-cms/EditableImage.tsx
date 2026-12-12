import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { CmsModal } from '@/lib/inline-cms/CmsModal'
import { CmsModalActions } from '@/lib/inline-cms/CmsModalActions'
import { uploadSiteImage, upsertImageUrl } from '@/lib/inline-cms/contentApi'
import { useInlineCmsOptional } from '@/lib/inline-cms/InlineCmsContext'
import { cn } from '@/lib/utils'

type EditableImageProps = {
  contentKey: string
  defaultSrc: string
  alt: string
  className?: string
  /** Shown on hero-style images in edit mode (S&K-style). */
  changeLabel?: string
}

export function EditableImage({
  contentKey,
  defaultSrc,
  alt,
  className,
  changeLabel = 'Change image',
}: EditableImageProps) {
  const cms = useInlineCmsOptional()
  const fileRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const src = cms ? cms.getImage(contentKey, defaultSrc) : defaultSrc
  const editable = cms?.editMode
  const outline = cms?.config.theme.outline
  const accent = cms?.config.theme.accentButton

  const openEditor = () => {
    if (!editable) return
    setPendingFile(null)
    setPreview(null)
    setOpen(true)
  }

  const onFile = (file: File | undefined) => {
    if (!file) return
    setPendingFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const save = async () => {
    if (!cms || !pendingFile) return
    setSaving(true)
    try {
      const url = await uploadSiteImage(
        cms.client,
        cms.config.storageBucket,
        contentKey,
        pendingFile,
      )
      await upsertImageUrl(cms.client, contentKey, url)
      await cms.refreshContent()
      toast.success('Published')
      setOpen(false)
      setPendingFile(null)
      if (preview) URL.revokeObjectURL(preview)
      setPreview(null)
    } catch {
      toast.error('Upload failed. Check file size and try again.')
    } finally {
      setSaving(false)
    }
  }

  const close = () => {
    setOpen(false)
    setPendingFile(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
  }

  return (
    <>
      <div className={cn('relative', editable && 'group')}>
        <button
          type="button"
          disabled={!editable}
          onClick={openEditor}
          className={cn(
            'block w-full p-0 text-left',
            editable && 'cursor-pointer',
            !editable && 'cursor-default',
          )}
        >
          <img
            src={src}
            alt={alt}
            className={cn(className, editable && outline)}
          />
        </button>
        {editable ? (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
            {changeLabel}
          </span>
        ) : null}
      </div>

      {open && editable && accent ? (
        <CmsModal title="Edit image" onClose={close}>
          <img
            src={preview ?? src}
            alt=""
            className="max-h-56 w-full rounded-xl object-cover"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-4 w-full rounded-xl border border-dashed border-[#cbd5e1] py-3 text-sm font-semibold text-[#475569] hover:border-[#94a3b8]"
          >
            Upload replacement image
          </button>
          <p className="mt-2 text-xs leading-5 text-[#64748b]">
            JPEG, PNG, or WebP. Publish when you are ready.
          </p>
          <CmsModalActions
            accentButton={accent}
            saving={saving}
            saveDisabled={!pendingFile}
            onCancel={close}
            onSave={() => void save()}
          />
        </CmsModal>
      ) : null}
    </>
  )
}
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Pencil,
  Printer,
  Trash2,
} from 'lucide-react'
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ReceiptView } from '@/components/receipt/ReceiptView'
import { DeleteProjectDialog } from '@/components/dashboard/DeleteProjectDialog'
import { ProjectPipelineBar } from '@/components/dashboard/ProjectPipelineBar'
import {
  formatStudioUsd,
  studioCardClass,
  submissionKindLabel,
} from '@/components/dashboard/dashboardUi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import { agreementReceiptFromPayload } from '@/lib/agreementReceiptFromPayload'
import { agreementReceiptFromStoredProject } from '@/lib/agreementReceiptFromStored'
import {
  downloadReceiptPdf,
  openReceiptDocument,
  printReceiptHtml,
  type ReceiptData,
} from '@/lib/receipts'
import { liveSiteDisplayLabel, liveSiteHref } from '@/lib/liveSiteUrl'
import {
  deleteStudioClient,
  deleteStudioSubmission,
  fetchStudioClient,
  updateStudioClient,
} from '@/lib/studioClient'
import {
  displayPipelineStage,
  parsePipelineStage,
  type PipelineStage,
} from '@/lib/studioPipeline'
import type { StudioClientDetail } from '@/lib/studioTypes'
import { cn } from '@/lib/utils'

export function ClientProjectDetailPage() {
  const { projectId = '' } = useParams()
  const { session } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const token = session?.access_token ?? ''

  const [editing, setEditing] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [previewReceipt, setPreviewReceipt] = useState<ReceiptData | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['studio-client', projectId],
    queryFn: () => fetchStudioClient(token, projectId),
    enabled: Boolean(token && projectId),
  })

  useEffect(() => {
    if (error instanceof Error && error.message === 'SESSION_EXPIRED') {
      navigate('/login', { replace: true, state: { from: `/dashboard/clients/${projectId}` } })
    }
    if (error instanceof Error && error.message === 'NOT_FOUND') {
      toast.error('Project not found')
      navigate('/dashboard/projects', { replace: true })
    }
  }, [error, navigate, projectId])

  const primaryAgreement = useMemo(() => {
    if (!data) return null
    return agreementReceiptFromStoredProject(data)
  }, [data])

  const clientDashboardNa = data?.clientDashboardNa ?? false

  const pipelineStage = useMemo(() => {
    if (!data) return 'client_intake' as PipelineStage
    return displayPipelineStage({
      quoteTotal: data.quoteTotal,
      amountPaid: data.amountPaid,
      depositDue: data.depositDue,
      signedAgreement: data.signedAgreement,
      pipelineStageStored: parsePipelineStage(data.pipelineStage) ?? null,
      clientDashboardNa,
    })
  }, [data, clientDashboardNa])

  const deleteSubmissionMutation = useMutation({
    mutationFn: (submissionId: string) =>
      deleteStudioSubmission(token, submissionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['studio-client', projectId] })
      void queryClient.invalidateQueries({ queryKey: ['studio-leads'] })
      void queryClient.invalidateQueries({ queryKey: ['studio-calls'] })
      toast.success('Submission removed')
    },
    onError: () => toast.error('Could not delete submission'),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteStudioClient(token, projectId),
    onSuccess: () => {
      setDeleteOpen(false)
      toast.success('Project removed')
      void queryClient.invalidateQueries({ queryKey: ['studio-dashboard'] })
      void queryClient.invalidateQueries({ queryKey: ['client-book'] })
      navigate('/dashboard/projects', { replace: true })
    },
    onError: () => toast.error('Could not delete project'),
  })

  const saveMutation = useMutation({
    mutationFn: (patch: Parameters<typeof updateStudioClient>[2]) =>
      updateStudioClient(token, projectId, patch),
    onSuccess: (project) => {
      queryClient.setQueryData(['studio-client', projectId], project)
      void queryClient.invalidateQueries({ queryKey: ['studio-client', projectId] })
      void queryClient.invalidateQueries({ queryKey: ['studio-dashboard'] })
      void queryClient.invalidateQueries({ queryKey: ['client-book'] })
      setEditing(false)
      toast.success('Saved')
    },
    onError: () => toast.error('Could not save changes'),
  })

  const pipelineMutation = useMutation({
    mutationFn: (patch: {
      pipelineStage?: PipelineStage | null
      clientDashboardNa?: boolean
    }) =>
      updateStudioClient(token, projectId, {
        pipelineStage: patch.pipelineStage,
        clientDashboardNa: patch.clientDashboardNa,
      }),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: ['studio-client', projectId] })
      const previous = queryClient.getQueryData<StudioClientDetail>([
        'studio-client',
        projectId,
      ])
      if (previous) {
        queryClient.setQueryData<StudioClientDetail>(
          ['studio-client', projectId],
          {
            ...previous,
            pipelineStage:
              patch.pipelineStage !== undefined
                ? patch.pipelineStage
                : previous.pipelineStage,
            clientDashboardNa:
              patch.clientDashboardNa !== undefined
                ? patch.clientDashboardNa
                : previous.clientDashboardNa,
          },
        )
      }
      return { previous }
    },
    onSuccess: (project, patch) => {
      queryClient.setQueryData<StudioClientDetail>(['studio-client', projectId], {
        ...project,
        pipelineStage:
          parsePipelineStage(project.pipelineStage) ??
          patch.pipelineStage ??
          project.pipelineStage,
        clientDashboardNa:
          patch.clientDashboardNa ?? project.clientDashboardNa ?? false,
      })
      void queryClient.invalidateQueries({ queryKey: ['studio-dashboard'] })
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['studio-client', projectId], context.previous)
      }
      toast.error(
        'Could not save milestone. Use npm run dev:api locally, or deploy the latest API to production.',
      )
    },
  })

  if (isLoading || !data) {
    return (
      <DetailShell>
        <p className="text-sm text-[#666]">Loading client…</p>
      </DetailShell>
    )
  }

  return (
    <DetailShell>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/dashboard/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#7a7a7a] uppercase hover:text-black"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            All projects
          </Link>
          <p className="mt-4 text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            {data.milestoneLabel}
          </p>
          <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
            {data.projectTitle}
          </h1>
          <p className="mt-2 font-mono text-sm text-[#666]">{data.id}</p>
          {data.liveSiteUrl ? (
            <a
              href={liveSiteHref(data.liveSiteUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-black underline underline-offset-4 hover:text-[#444]"
            >
              <ExternalLink className="size-4 shrink-0" aria-hidden />
              {liveSiteDisplayLabel(data.liveSiteUrl)}
            </a>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {data.liveSiteUrl ? (
            <a
              href={liveSiteHref(data.liveSiteUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex h-9 items-center justify-center gap-2 rounded-full bg-black px-4 text-sm font-medium text-white',
                'hover:bg-black/90',
              )}
            >
              <ExternalLink className="size-4" aria-hidden />
              Live site
            </a>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => setEditing((v) => !v)}
          >
            <Pencil className="size-4" aria-hidden />
            {editing ? 'Cancel edit' : 'Edit'}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-full text-red-800 hover:text-red-900"
            disabled={deleteMutation.isPending}
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="size-4" aria-hidden />
            Delete
          </Button>
        </div>
      </header>

      <ProjectPipelineBar
        stage={pipelineStage}
        clientDashboardNa={clientDashboardNa}
        saving={pipelineMutation.isPending}
        onStageChange={(stage) => pipelineMutation.mutate({ pipelineStage: stage })}
        onClientDashboardNaChange={(na) =>
          pipelineMutation.mutate({ clientDashboardNa: na })
        }
      />

      {editing ? (
        <EditProjectForm
          project={data}
          saving={saveMutation.isPending}
          onSave={(patch) => saveMutation.mutate(patch)}
        />
      ) : (
        <section className={cn(studioCardClass, 'mt-8')}>
          <h2 className="font-display text-lg font-bold text-black">Contact & project</h2>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <DetailField label="Client" value={data.name} />
            <DetailField label="Business" value={data.businessName ?? '—'} />
            <DetailField label="Email" value={data.email} />
            <DetailField label="Phone" value={data.phone} />
            <DetailField label="Service" value={data.serviceType ?? '—'} />
            <DetailField label="Timeline" value={data.estimatedTimeline ?? '—'} />
            <DetailField label="Quote" value={formatStudioUsd(data.quoteTotal)} />
            <DetailField label="Paid" value={formatStudioUsd(data.amountPaid)} />
            <DetailField label="Owed" value={formatStudioUsd(data.amountOwed)} />
            <DetailField label="Updated" value={data.updatedAt ?? '—'} />
            <DetailField
              label="Live website"
              value={
                data.liveSiteUrl ? (
                  <a
                    href={liveSiteHref(data.liveSiteUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-black underline underline-offset-4"
                  >
                    {liveSiteDisplayLabel(data.liveSiteUrl)}
                  </a>
                ) : (
                  '—'
                )
              }
            />
          </dl>
        </section>
      )}

      <section className={cn(studioCardClass, 'mt-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-black">
            Signed agreement
          </h2>
          {primaryAgreement ? (
            <ReceiptActionButtons data={primaryAgreement} />
          ) : null}
        </div>
        {primaryAgreement ? (
          <div className="mt-6 overflow-x-auto rounded-xl border border-[#eee] bg-[#fafafa] p-4">
            <ReceiptView data={primaryAgreement} id="studio-receipt" />
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#666]">
            No signed agreement on file yet for this project.
          </p>
        )}
      </section>

      <section className={cn(studioCardClass, 'mt-6')}>
        <h2 className="font-display text-lg font-bold text-black">
          Agreement & intake history
        </h2>
        <ul className="mt-4 divide-y divide-[#eee]">
          {data.submissions.length === 0 ? (
            <li className="py-4 text-sm text-[#666]">No submissions stored.</li>
          ) : (
            data.submissions.map((sub) => {
              const variant =
                sub.kind === 'agreement_community'
                  ? 'agreement_community'
                  : sub.kind === 'agreement_commercial'
                    ? 'agreement_commercial'
                    : null
              const receipt =
                variant &&
                agreementReceiptFromPayload(
                  sub.payload,
                  data.id,
                  typeof sub.payload.receiptId === 'string'
                    ? sub.payload.receiptId
                    : sub.id,
                  variant,
                )

              return (
                <li
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-black">
                      {submissionKindLabel(sub.kind)}
                    </p>
                    <p className="text-xs text-[#666]">
                      {new Date(sub.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {receipt ? (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => setPreviewReceipt(receipt)}
                        >
                          Preview
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => openReceiptDocument(receipt)}
                        >
                          Open / print
                        </Button>
                      </>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="rounded-full text-red-800"
                      disabled={deleteSubmissionMutation.isPending}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete this ${submissionKindLabel(sub.kind).toLowerCase()}?`,
                          )
                        ) {
                          deleteSubmissionMutation.mutate(sub.id)
                        }
                      }}
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      Delete
                    </Button>
                  </div>
                </li>
              )
            })
          )}
        </ul>
      </section>

      <section className={cn(studioCardClass, 'mt-6 mb-10')}>
        <h2 className="font-display text-lg font-bold text-black">Payments</h2>
        <ul className="mt-4 divide-y divide-[#eee]">
          {data.payments.length === 0 ? (
            <li className="py-4 text-sm text-[#666]">No Stripe payments recorded.</li>
          ) : (
            data.payments.map((pay) => (
              <li key={pay.id} className="flex flex-wrap justify-between gap-2 py-4 text-sm">
                <span className="text-[#666]">
                  {new Date(pay.createdAt).toLocaleString()}
                </span>
                <span className="font-semibold text-black">
                  {pay.amountCents != null
                    ? formatStudioUsd(pay.amountCents / 100)
                    : '—'}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>

      {previewReceipt && previewReceipt !== primaryAgreement ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold">Submission copy</h3>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPreviewReceipt(null)}
              >
                Close
              </Button>
            </div>
            <div className="mt-4 border border-[#eee] bg-[#fafafa] p-4">
              <ReceiptView data={previewReceipt} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <ReceiptActionButtons data={previewReceipt} />
            </div>
          </div>
        </div>
      ) : null}

      <DeleteProjectDialog
        open={deleteOpen}
        projectId={data.id}
        projectTitle={data.projectTitle}
        deleting={deleteMutation.isPending}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </DetailShell>
  )
}

function DetailShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-10">{children}</div>
  )
}

function DetailField({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-black">{value}</dd>
    </div>
  )
}

function ReceiptActionButtons({ data }: { data: ReceiptData }) {
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="rounded-full"
        onClick={() => openReceiptDocument(data)}
      >
        <Printer className="size-4" aria-hidden />
        Open / print
      </Button>
      <Button
        type="button"
        variant="outline"
        className="rounded-full"
        onClick={() => void downloadReceiptPdf(data)}
      >
        <Download className="size-4" aria-hidden />
        Download PDF
      </Button>
      <Button
        type="button"
        variant="outline"
        className="rounded-full"
        onClick={() => printReceiptHtml(data)}
      >
        Print
      </Button>
    </>
  )
}

function EditProjectForm({
  project,
  saving,
  onSave,
}: {
  project: NonNullable<Awaited<ReturnType<typeof fetchStudioClient>>>
  saving: boolean
  onSave: (patch: Parameters<typeof updateStudioClient>[2]) => void
}) {
  const [form, setForm] = useState({
    name: project.name,
    email: project.email,
    phone: project.phone,
    businessName: project.businessName ?? '',
    serviceType: project.serviceType ?? '',
    projectTitle: project.projectTitle,
    quoteTotal: String(project.quoteTotal),
    amountPaid: String(project.amountPaid),
    depositDue: project.depositDue != null ? String(project.depositDue) : '',
    estimatedTimeline: project.estimatedTimeline ?? '',
    liveSiteUrl: project.liveSiteUrl ?? '',
  })

  return (
    <form
      className={cn(studioCardClass, 'mt-8 space-y-4')}
      onSubmit={(e) => {
        e.preventDefault()
        onSave({
          name: form.name,
          email: form.email,
          phone: form.phone,
          businessName: form.businessName || undefined,
          serviceType: form.serviceType || undefined,
          projectTitle: form.projectTitle,
          quoteTotal: Number(form.quoteTotal) || 0,
          amountPaid: Number(form.amountPaid) || 0,
          depositDue: form.depositDue ? Number(form.depositDue) : undefined,
          estimatedTimeline: form.estimatedTimeline || undefined,
          liveSiteUrl: form.liveSiteUrl.trim() || null,
        })
      }}
    >
      <h2 className="font-display text-lg font-bold text-black">Edit project</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
            Live website domain
          </span>
          <Input
            className="mt-1 rounded-xl"
            placeholder="clientdomain.com or https://…"
            value={form.liveSiteUrl}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, liveSiteUrl: e.target.value }))
            }
          />
        </label>
        {(
          [
            ['name', 'Client name'],
            ['email', 'Email'],
            ['phone', 'Phone'],
            ['businessName', 'Business'],
            ['serviceType', 'Service type'],
            ['projectTitle', 'Project title'],
            ['quoteTotal', 'Quote total'],
            ['amountPaid', 'Amount paid'],
            ['depositDue', 'Deposit due'],
            ['estimatedTimeline', 'Timeline'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block text-sm">
            <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              {label}
            </span>
            <Input
              className="mt-1 rounded-xl"
              value={form[key]}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, [key]: e.target.value }))
              }
            />
          </label>
        ))}
      </div>
      <Button type="submit" disabled={saving} className="rounded-full">
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  )
}
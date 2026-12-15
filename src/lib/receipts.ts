import { jsPDF } from 'jspdf'

import { siteBrandLine, siteConfig } from '@/config/site'
import type { CarePlanId } from '@/data/carePlans'
import { DEFAULT_CARE_PLAN_ID } from '@/data/carePlans'
import type { QuoteLineItem } from '@/data/projectPricing'
import { studioContact } from '@/data/studio'
import {
  buildCommercialAgreementSections,
  buildCommunityAgreementSections,
  carePlanIdFromName,
  sectionsToPlainText,
} from '@/lib/agreementDocument'

export type PaymentReceiptData = {
  kind: 'payment'
  receiptId: string
  issuedAt: string
  name: string
  phone: string
  email: string
  projectTitle: string
  amount: number
  stripeSessionId?: string
  paymentStatus?: string
}

export type AgreementReceiptData = {
  kind: 'agreement'
  receiptId: string
  issuedAt: string
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: string
  projectTitle: string
  projectId?: string
  quoteTotal: number
  setupFee: number
  estimatedTimeline?: string
  quoteLineItems?: QuoteLineItem[]
  depositDue: number
  milestoneMid: number
  milestoneFinal: number
  carePlanName?: string
  carePlanMonthly?: number
  carePlanId?: CarePlanId
  signedFullName: string
  signatureDataUrl?: string
}

export type CommunityAgreementReceiptData = {
  kind: 'community-agreement'
  receiptId: string
  issuedAt: string
  name: string
  phone: string
  email: string
  organizationName: string
  projectTitle: string
  signedFullName: string
  signatureDataUrl?: string
}

export type ReceiptData =
  | PaymentReceiptData
  | AgreementReceiptData
  | CommunityAgreementReceiptData

export type ReceiptAction = {
  label: string
  onClick: () => void
}

export function createReceiptId(kind: ReceiptData['kind']) {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  const prefix =
    kind === 'payment'
      ? 'PAY'
      : kind === 'community-agreement'
        ? 'NPO'
        : 'AGR'
  return `${prefix}-${stamp}-${suffix}`
}

export function formatReceiptDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function studioLines(doc: jsPDF, y: number) {
  doc.setFontSize(9)
  doc.setTextColor(100)
  doc.text(siteBrandLine, 20, y)
  doc.text(studioContact.locationShort, 20, y + 5)
  doc.text(studioContact.email, 20, y + 10)
  doc.text(studioContact.phone, 20, y + 15)
  doc.setTextColor(0)
}

function agreementPlainText(data: AgreementReceiptData) {
  const carePlanId =
    data.carePlanId ?? carePlanIdFromName(data.carePlanName) ?? DEFAULT_CARE_PLAN_ID
  const sections = buildCommercialAgreementSections({
    serviceType: data.serviceType,
    quoteTotal: data.quoteTotal,
    setupFee: data.setupFee,
    quoteLineItems: data.quoteLineItems ?? [],
    estimatedTimeline: data.estimatedTimeline ?? '',
    carePlanId,
    deposit: data.depositDue,
    balanceDue: data.milestoneFinal,
  })
  return sectionsToPlainText('Web design & development agreement', sections, {
    name: data.name,
    email: data.email,
    phone: data.phone,
    businessName: data.businessName,
    projectTitle: data.projectTitle,
    projectId: data.projectId,
    receiptId: data.receiptId,
    signedFullName: data.signedFullName,
    signedAt: data.issuedAt,
  })
}

function communityPlainText(data: CommunityAgreementReceiptData) {
  return sectionsToPlainText(
    'Community nonprofit website agreement',
    buildCommunityAgreementSections(),
    {
      name: data.name,
      email: data.email,
      phone: data.phone,
      organizationName: data.organizationName,
      projectTitle: data.projectTitle,
      receiptId: data.receiptId,
      signedFullName: data.signedFullName,
      signedAt: data.issuedAt,
    },
  )
}

function addPdfWrappedText(
  doc: jsPDF,
  y: number,
  text: string,
  maxY = 270,
): number {
  const lines = doc.splitTextToSize(text, 170)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  let cursor = y
  for (const line of lines) {
    if (cursor > maxY) {
      doc.addPage()
      cursor = 20
    }
    doc.text(line, 20, cursor)
    cursor += 4.5
  }
  return cursor + 4
}

function addPdfSection(
  doc: jsPDF,
  y: number,
  title: string,
  lines: string[],
): number {
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text(title, 20, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  let cursor = y + 7
  for (const line of lines) {
    doc.text(line, 20, cursor)
    cursor += 6
  }
  return cursor + 4
}

export function downloadReceiptPdf(data: ReceiptData) {
  const doc = new jsPDF({ unit: 'mm', format: 'letter' })
  const title =
    data.kind === 'payment'
      ? 'Payment receipt'
      : data.kind === 'community-agreement'
        ? 'Community website agreement'
        : 'Signed agreement confirmation'

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text(title, 20, 22)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Receipt #${data.receiptId}`, 20, 30)
  doc.text(`Issued ${formatReceiptDate(data.issuedAt)}`, 20, 36)

  studioLines(doc, 48)

  let y = 72

  y = addPdfSection(doc, y, 'Client', [
    data.name,
    data.email,
    data.phone,
    ...(data.kind === 'agreement' && data.businessName
      ? [`Business: ${data.businessName}`]
      : []),
    ...(data.kind === 'community-agreement'
      ? [`Organization: ${data.organizationName}`]
      : []),
  ])

  y = addPdfSection(doc, y, 'Project', [
    data.projectTitle,
    ...(data.kind === 'agreement' && data.projectId
      ? [`Project ID: ${data.projectId}`]
      : []),
    ...(data.kind === 'agreement'
      ? [`Type: ${data.serviceType}`]
      : []),
    ...(data.kind === 'community-agreement'
      ? ['Program: Free community nonprofit website']
      : []),
  ])

  if (data.kind === 'payment') {
    y = addPdfSection(doc, y, 'Payment', [
      `Amount: $${data.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      `Status: ${data.paymentStatus ?? 'Paid via Stripe Checkout'}`,
    ])
  } else if (data.kind === 'agreement') {
    y = addPdfWrappedText(doc, y, agreementPlainText(data))
    if (data.signatureDataUrl) {
      try {
        if (y > 240) {
          doc.addPage()
          y = 20
        }
        doc.addImage(data.signatureDataUrl, 'PNG', 20, y + 2, 55, 22)
        y += 30
      } catch {
        /* skip invalid signature image */
      }
    }
  } else {
    y = addPdfWrappedText(doc, y, communityPlainText(data))
    if (data.signatureDataUrl) {
      try {
        if (y > 240) {
          doc.addPage()
          y = 20
        }
        doc.addImage(data.signatureDataUrl, 'PNG', 20, y + 2, 55, 22)
        y += 30
      } catch {
        /* skip invalid signature image */
      }
    }
  }

  doc.setFontSize(9)
  doc.setTextColor(120)
  const footerY = Math.min(y + 8, 280)
  doc.text(
    'Full agreement text as read and signed. Keep this copy for your records.',
    20,
    footerY,
  )

  const slug = data.projectTitle.replace(/[^\w]+/g, '-').slice(0, 40)
  doc.save(`${data.receiptId}-${slug}.pdf`)
}

export function printReceiptHtml(data: ReceiptData) {
  const win = window.open('', '_blank')
  if (!win) return false

  const body = renderReceiptPrintDocument(data)
  win.document.open()
  win.document.write(body)
  win.document.close()
  win.opener = null
  win.focus()
  window.setTimeout(() => {
    win.print()
  }, 200)
  return true
}

function money(amount: number) {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function renderReceiptPrintDocument(data: ReceiptData): string {
  const isPayment = data.kind === 'payment'
  const title = isPayment
    ? 'Payment receipt'
    : data.kind === 'community-agreement'
      ? 'Community website agreement'
      : 'Signed agreement confirmation'

  const signatureBlock =
    (data.kind === 'agreement' || data.kind === 'community-agreement') &&
    data.signatureDataUrl
      ? `<img src="${data.signatureDataUrl}" alt="Signature" width="220" height="88" style="display:block;margin-top:8px;" />`
      : ''

  const agreementBody =
    data.kind === 'agreement'
      ? `<pre class="agreement">${escapeHtml(agreementPlainText(data))}</pre>`
      : data.kind === 'community-agreement'
        ? `<pre class="agreement">${escapeHtml(communityPlainText(data))}</pre>`
        : ''

  const paymentExtra = isPayment
    ? `<tr><td>Amount paid / due</td><td>${money(data.amount)}</td></tr>
       <tr><td>Status</td><td>${escapeHtml(data.paymentStatus ?? 'Paid via Stripe Checkout')}</td></tr>`
    : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — ${escapeHtml(data.receiptId)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Georgia, 'Times New Roman', serif; color: #111; margin: 0; padding: 32px 24px; }
    h1 { font-size: 22px; margin: 0 0 4px; font-weight: 700; }
    .meta { font-size: 12px; color: #666; margin-bottom: 24px; }
    .studio { font-size: 12px; line-height: 1.5; color: #444; margin-bottom: 28px; padding-bottom: 20px; border-bottom: 2px solid #111; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    td { padding: 8px 0; vertical-align: top; border-bottom: 1px solid #eee; }
    td:first-child { width: 38%; color: #666; padding-right: 12px; }
    pre.agreement { font-family: Georgia, 'Times New Roman', serif; font-size: 12px; line-height: 1.55; white-space: pre-wrap; margin: 24px 0 0; padding: 16px 0; border-top: 2px solid #111; }
    .footer { margin-top: 32px; font-size: 11px; color: #999; }
    @media print {
      body { padding: 16px; }
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p class="meta">Receipt #${escapeHtml(data.receiptId)}<br />Issued ${escapeHtml(formatReceiptDate(data.issuedAt))}</p>
  <div class="studio">
    <strong>${escapeHtml(siteConfig.name)}</strong> — Web &amp; App Studio<br />
    ${escapeHtml(studioContact.locationShort)}<br />
    ${escapeHtml(studioContact.email)} · ${escapeHtml(studioContact.phone)}
  </div>
  <table>
    <tr><td>Client</td><td>${escapeHtml(data.name)}</td></tr>
    <tr><td>Email</td><td>${escapeHtml(data.email)}</td></tr>
    <tr><td>Phone</td><td>${escapeHtml(data.phone)}</td></tr>
    <tr><td>Project</td><td>${escapeHtml(data.projectTitle)}</td></tr>
    ${paymentExtra}
  </table>
  ${agreementBody}
  ${signatureBlock && !agreementBody ? signatureBlock : agreementBody && (data.kind === 'agreement' || data.kind === 'community-agreement') && data.signatureDataUrl ? `<p style="margin-top:16px;"><strong>Signature on file</strong><br/><img src="${data.signatureDataUrl}" alt="Signature" width="220" height="88" style="display:block;margin-top:8px;" /></p>` : signatureBlock}
  <p class="footer">Full agreement text as read and signed. Keep this copy for your records.</p>
</body>
</html>`
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
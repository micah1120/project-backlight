import { jsPDF } from 'jspdf'

import { siteBrandLine, siteConfig } from '@/config/site'
import type { QuoteLineItem } from '@/data/projectPricing'
import { BALANCE_PERCENT, DEPOSIT_PERCENT } from '@/data/projectPricing'
import { studioContact } from '@/data/studio'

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
    y = addPdfSection(doc, y, 'Agreement summary', [
      `Project quote: $${data.quoteTotal.toLocaleString()}`,
      `Setup fee included: $${data.setupFee.toLocaleString()}`,
      ...(data.estimatedTimeline
        ? [`Timeline: ${data.estimatedTimeline}`]
        : []),
      ...(data.carePlanName
        ? [
            `After launch: ${data.carePlanName}${data.carePlanMonthly && data.carePlanMonthly > 0 ? ` ($${data.carePlanMonthly}/mo)` : ''}`,
          ]
        : []),
      `Project retainer (${Math.round(DEPOSIT_PERCENT * 100)}%): $${data.depositDue.toLocaleString()}`,
      'Retainer holds the start date and covers other work set aside.',
      'Not refunded once work starts. Up to 25% may be refunded by milestone.',
      `Balance at handover (${Math.round(BALANCE_PERCENT * 100)}%): $${data.milestoneFinal.toLocaleString()}`,
      `Signed by: ${data.signedFullName}`,
    ])
    if (data.signatureDataUrl) {
      try {
        doc.addImage(data.signatureDataUrl, 'PNG', 20, y + 2, 55, 22)
        y += 30
      } catch {
        /* skip invalid signature image */
      }
    }
  } else {
    y = addPdfSection(doc, y, 'Agreement summary', [
      'Scope: 3–5 page site — Home, About, News/Events, Contact, optional donations',
      'Studio provides: domain setup, database config, hosting setup, simple CMS',
      'Organization pays ongoing domain, database, and hosting fees',
      `Signed by: ${data.signedFullName}`,
    ])
    if (data.signatureDataUrl) {
      try {
        doc.addImage(data.signatureDataUrl, 'PNG', 20, y + 2, 55, 22)
        y += 30
      } catch {
        /* skip invalid signature image */
      }
    }
  }

  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text(
    'This document is your studio copy. Keep it for your records.',
    20,
    265,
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

  const agreementExtra =
    data.kind === 'agreement'
      ? `
        ${data.projectId ? `<tr><td>Project ID</td><td>${escapeHtml(data.projectId)}</td></tr>` : ''}
        <tr><td>Business</td><td>${escapeHtml(data.businessName || '—')}</td></tr>
        <tr><td>Project type</td><td>${escapeHtml(data.serviceType)}</td></tr>
        <tr><td>Project quote</td><td>${money(data.quoteTotal)}</td></tr>
        <tr><td>Setup fee (included)</td><td>${money(data.setupFee)}</td></tr>
        ${data.estimatedTimeline ? `<tr><td>Timeline</td><td>${escapeHtml(data.estimatedTimeline)}</td></tr>` : ''}
        <tr><td>Project retainer (${Math.round(DEPOSIT_PERCENT * 100)}%)</td><td>${money(data.depositDue)}</td></tr>
        <tr><td>Retainer terms</td><td>Holds the start date and covers other work set aside. Not refunded once work has started. Up to 25% may be refunded depending on the milestone.</td></tr>
        <tr><td>Balance at handover (${Math.round(BALANCE_PERCENT * 100)}%)</td><td>${money(data.milestoneFinal)}</td></tr>
        <tr><td>Signed by</td><td>${escapeHtml(data.signedFullName)}</td></tr>
      `
      : data.kind === 'community-agreement'
        ? `
        <tr><td>Organization</td><td>${escapeHtml(data.organizationName)}</td></tr>
        <tr><td>Program</td><td>Free community nonprofit website</td></tr>
        <tr><td>Scope</td><td>3–5 pages with optional donations; CMS included</td></tr>
        <tr><td>Ongoing costs</td><td>Domain, database, and hosting paid by the organization</td></tr>
        <tr><td>Signed by</td><td>${escapeHtml(data.signedFullName)}</td></tr>
      `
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
    ${agreementExtra}
    ${paymentExtra}
  </table>
  ${signatureBlock}
  <p class="footer">Keep this copy for your records.</p>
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
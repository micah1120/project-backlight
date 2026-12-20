import type { AgreementSection } from './agreementDocument.js'
import {
  buildCommercialAgreementSections,
  buildCommunityAgreementSections,
  carePlanIdFromName,
} from './agreementDocument.js'
import { DEFAULT_CARE_PLAN_ID } from '../data/carePlans.js'
import { studioContact } from '../data/studio.js'
import { siteConfig } from '../config/site.js'
import {
  brandWordmarkHtml,
  receiptAccent,
  receiptBorder,
  receiptMuted,
  receiptSurface,
} from './receiptBrand.js'
import {
  formatReceiptDate,
  receiptDocumentKindLabel,
  receiptDocumentTitle,
  type ReceiptData,
} from './receiptTypes.js'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function money(amount: number) {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function agreementSectionsFor(data: ReceiptData): AgreementSection[] | null {
  if (data.kind === 'agreement') {
    const carePlanId =
      data.carePlanId ??
      carePlanIdFromName(data.carePlanName) ??
      DEFAULT_CARE_PLAN_ID
    return buildCommercialAgreementSections({
      serviceType: data.serviceType,
      quoteTotal: data.quoteTotal,
      setupFee: data.setupFee,
      quoteLineItems: data.quoteLineItems ?? [],
      estimatedTimeline: data.estimatedTimeline ?? '',
      carePlanId,
      deposit: data.depositDue,
      balanceDue: data.milestoneFinal,
      webpageIncludes: data.webpageIncludes,
    })
  }
  if (data.kind === 'community-agreement') {
    return buildCommunityAgreementSections()
  }
  return null
}

function agreementTitleFor(data: ReceiptData) {
  if (data.kind === 'community-agreement') {
    return 'Community nonprofit website agreement'
  }
  if (data.kind === 'agreement') {
    return 'Web design & development agreement'
  }
  return ''
}

export function renderAgreementSectionsHtml(sections: AgreementSection[]) {
  return sections
    .map((section) => {
      const heading = section.heading
        ? `<h4 style="margin:20px 0 8px;font-size:15px;font-weight:600;color:${receiptAccent};">${escapeHtml(section.heading)}</h4>`
        : ''
      const paragraphs = (section.paragraphs ?? [])
        .map(
          (p) =>
            `<p style="margin:0 0 10px;font-size:13px;line-height:1.65;color:#333;">${escapeHtml(p)}</p>`,
        )
        .join('')
      const bullets = section.bullets?.length
        ? `<ul style="margin:0 0 12px;padding-left:18px;font-size:13px;line-height:1.6;color:#333;">${section.bullets
            .map(
              (b) => `<li style="margin-bottom:4px;">${escapeHtml(b)}</li>`,
            )
            .join('')}</ul>`
        : ''
      const subsections = (section.subsections ?? [])
        .map((sub) => {
          const items = sub.text
            .split('\n')
            .map(
              (line) =>
                `<li style="margin-bottom:4px;">${escapeHtml(line)}</li>`,
            )
            .join('')
          return `<p style="margin:12px 0 6px;font-size:13px;font-weight:600;color:${receiptAccent};">${escapeHtml(sub.label)}</p><ul style="margin:0 0 8px;padding-left:18px;font-size:13px;line-height:1.55;">${items}</ul>`
        })
        .join('')
      return `<section style="margin-bottom:4px;">${heading}${paragraphs}${bullets}${subsections}</section>`
    })
    .join('')
}

function metaRows(data: ReceiptData) {
  const rows: { label: string; value: string }[] = [
    { label: 'Client', value: data.name },
    { label: 'Email', value: data.email },
    { label: 'Phone', value: data.phone },
    { label: 'Project', value: data.projectTitle },
  ]

  if (data.kind === 'agreement') {
    if (data.projectId) rows.push({ label: 'Project ID', value: data.projectId })
    if (data.businessName) {
      rows.push({ label: 'Business', value: data.businessName })
    }
    rows.push({ label: 'Project type', value: data.serviceType })
    if (data.estimatedTimeline) {
      rows.push({ label: 'Timeline', value: data.estimatedTimeline })
    }
    if (data.carePlanName) {
      rows.push({
        label: 'After launch',
        value:
          data.carePlanMonthly && data.carePlanMonthly > 0
            ? `${data.carePlanName} · $${data.carePlanMonthly}/mo`
            : data.carePlanName,
      })
    }
    rows.push({ label: 'Signed by', value: data.signedFullName })
  } else if (data.kind === 'community-agreement') {
    rows.push({ label: 'Organization', value: data.organizationName })
    rows.push({ label: 'Signed by', value: data.signedFullName })
  } else if (data.kind === 'quote-intake') {
    rows.push({ label: 'Project ID', value: data.projectId })
    if (data.businessName) {
      rows.push({ label: 'Business', value: data.businessName })
    }
    rows.push({ label: 'Service type', value: data.serviceType })
    if (data.webpageIncludes?.length) {
      rows.push({
        label: 'Website consists of',
        value: data.webpageIncludes.join(', '),
      })
    }
    if (data.estimatedTimeline) {
      rows.push({ label: 'Timeline', value: data.estimatedTimeline })
    }
    if (data.callWhen) {
      rows.push({ label: 'Requested call', value: data.callWhen })
    }
  }

  return rows
}

function lineItemsHtml(data: ReceiptData) {
  if (data.kind === 'payment') {
    return `<tr>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;">Project payment</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;color:${receiptMuted};">${escapeHtml(data.projectTitle)}</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;text-align:right;font-weight:600;">${money(data.amount)}</td>
    </tr>`
  }

  if (
    (data.kind === 'agreement' || data.kind === 'quote-intake') &&
    data.quoteLineItems?.length
  ) {
    return data.quoteLineItems
      .map(
        (line) => `<tr>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;">${escapeHtml(line.label)}</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;color:${receiptMuted};">Quoted scope</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;text-align:right;">${money(line.price)}</td>
    </tr>`,
      )
      .join('')
  }

  if (data.kind === 'community-agreement') {
    return `<tr>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;">Community website program</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;color:${receiptMuted};">3–5 pages · CMS · launch</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;text-align:right;">$0.00</td>
    </tr>`
  }

  if (data.kind === 'quote-intake') {
    return `<tr>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;">${escapeHtml(data.serviceType || 'Project package')}</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;color:${receiptMuted};">Build your quote estimate</td>
      <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;text-align:right;">${money(data.quoteTotal)}</td>
    </tr>`
  }

  return `<tr>
    <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;">Project quote</td>
    <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;color:${receiptMuted};">${escapeHtml(data.kind === 'agreement' ? data.serviceType : '')}</td>
    <td style="padding:12px 14px;border-bottom:1px solid ${receiptBorder};font-size:13px;text-align:right;">${data.kind === 'agreement' ? money(data.quoteTotal) : ''}</td>
  </tr>`
}

function totalsHtml(data: ReceiptData) {
  if (data.kind === 'payment') {
    return `<tr><td colspan="2" style="padding:10px 14px;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:${receiptMuted};">Amount paid</td>
    <td style="padding:10px 14px;text-align:right;font-size:18px;font-weight:700;">${money(data.amount)}</td></tr>`
  }
  if (data.kind === 'agreement') {
    return [
      `<tr><td colspan="2" style="padding:8px 14px;font-size:13px;color:${receiptMuted};">Project total</td><td style="padding:8px 14px;text-align:right;font-weight:600;">${money(data.quoteTotal)}</td></tr>`,
      `<tr><td colspan="2" style="padding:8px 14px;font-size:13px;color:${receiptMuted};">Project retainer (50%)</td><td style="padding:8px 14px;text-align:right;">${money(data.depositDue)}</td></tr>`,
      `<tr><td colspan="2" style="padding:8px 14px;font-size:13px;color:${receiptMuted};">Balance at handover (50%)</td><td style="padding:8px 14px;text-align:right;">${money(data.milestoneFinal)}</td></tr>`,
    ].join('')
  }
  if (data.kind === 'quote-intake') {
    return [
      `<tr><td colspan="2" style="padding:8px 14px;font-size:13px;color:${receiptMuted};">Project estimate</td><td style="padding:8px 14px;text-align:right;font-weight:600;">${money(data.quoteTotal)}</td></tr>`,
      data.setupFee > 0
        ? `<tr><td colspan="2" style="padding:8px 14px;font-size:13px;color:${receiptMuted};">Setup fee (in estimate)</td><td style="padding:8px 14px;text-align:right;">${money(data.setupFee)}</td></tr>`
        : '',
      `<tr><td colspan="2" style="padding:8px 14px;font-size:13px;color:${receiptMuted};">Project retainer (50%)</td><td style="padding:8px 14px;text-align:right;">${money(data.depositDue)}</td></tr>`,
    ].join('')
  }
  return ''
}

export function buildReceiptDocumentInnerHtml(
  data: ReceiptData,
  options?: { invertedHeader?: boolean; siteUrl?: string },
) {
  const title = receiptDocumentTitle(data)
  const kindLabel = receiptDocumentKindLabel(data)
  const sections = agreementSectionsFor(data)
  const agreementTitle = agreementTitleFor(data)
  const signature =
    (data.kind === 'agreement' || data.kind === 'community-agreement') &&
    data.signatureDataUrl
      ? `<div style="margin-top:20px;padding:16px;border:1px dashed ${receiptBorder};border-radius:10px;background:#fff;">
        <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${receiptMuted};margin-bottom:8px;">Authorized signature</div>
        <img src="${data.signatureDataUrl}" alt="Signature" width="240" height="96" style="display:block;max-width:100%;height:auto;" />
        <div style="margin-top:8px;font-size:12px;color:${receiptMuted};">Signed electronically ${escapeHtml(formatReceiptDate(data.issuedAt))}</div>
      </div>`
      : ''

  const meta = metaRows(data)
    .map(
      (row) => `<div style="margin-bottom:8px;">
      <div style="font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${receiptMuted};">${escapeHtml(row.label)}</div>
      <div style="font-size:13px;color:${receiptAccent};margin-top:2px;">${escapeHtml(row.value)}</div>
    </div>`,
    )
    .join('')

  const paymentStatus =
    data.kind === 'payment'
      ? `<div style="display:inline-block;margin-top:8px;padding:4px 10px;border-radius:999px;background:#e8f5e9;color:#1b5e20;font-size:11px;font-weight:600;">${escapeHtml(data.paymentStatus ?? 'Paid')}</div>`
      : ''

  const agreementBlock = sections
    ? `<div style="margin-top:24px;padding:20px;border-radius:12px;background:${receiptSurface};border:1px solid ${receiptBorder};">
    <div style="font-size:11px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:${receiptMuted};margin-bottom:12px;">Agreement as read & signed</div>
    <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${receiptAccent};margin-bottom:8px;">${escapeHtml(agreementTitle)}</div>
    ${renderAgreementSectionsHtml(sections)}
  </div>`
    : ''

  const headerBg = options?.invertedHeader !== false ? receiptAccent : '#fff'
  const wordmark = brandWordmarkHtml(true, undefined, options?.siteUrl)

  return `<div class="pb-receipt-doc" style="font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111;max-width:720px;margin:0 auto;background:#fff;border:1px solid ${receiptBorder};border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.06);">
  <div style="background:${headerBg};color:#fafafa;padding:22px 24px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;align-items:flex-start;">
    ${wordmark}
    <div style="text-align:right;">
      <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.12);font-size:10px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;">${escapeHtml(kindLabel)}</div>
      <div style="margin-top:10px;font-size:22px;font-weight:700;line-height:1.2;">${escapeHtml(title)}</div>
      <div style="margin-top:6px;font-size:12px;opacity:0.85;">#${escapeHtml(data.receiptId)}</div>
      <div style="margin-top:4px;font-size:12px;opacity:0.75;">${escapeHtml(formatReceiptDate(data.issuedAt))}</div>
      ${paymentStatus}
    </div>
  </div>
  <div style="padding:22px 24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:24px;border-bottom:1px solid ${receiptBorder};">
    <div>
      <p style="margin:0 0 12px;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${receiptMuted};">From</p>
      <div style="font-size:14px;font-weight:600;color:${receiptAccent};">${escapeHtml(siteConfig.name)}</div>
      <div style="margin-top:6px;font-size:12px;line-height:1.55;color:${receiptMuted};">
        ${escapeHtml(studioContact.locationShort)}<br/>
        ✉ ${escapeHtml(studioContact.email)}<br/>
        ☎ ${escapeHtml(studioContact.phone)}
      </div>
    </div>
    <div>
      <p style="margin:0 0 12px;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${receiptMuted};">Bill to</p>
      ${meta}
    </div>
  </div>
  <div style="padding:8px 24px 16px;">
    <table style="width:100%;border-collapse:collapse;margin-top:8px;">
      <thead>
        <tr style="background:${receiptSurface};">
          <th style="text-align:left;padding:10px 14px;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:${receiptMuted};">Description</th>
          <th style="text-align:left;padding:10px 14px;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:${receiptMuted};">Details</th>
          <th style="text-align:right;padding:10px 14px;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:${receiptMuted};">Amount</th>
        </tr>
      </thead>
      <tbody>${lineItemsHtml(data)}</tbody>
      <tfoot>${totalsHtml(data)}</tfoot>
    </table>
  </div>
  <div style="padding:0 24px 22px;">
  ${agreementBlock}
  ${signature}
  <div style="padding-top:16px;margin-top:16px;border-top:1px solid ${receiptBorder};font-size:11px;line-height:1.5;color:${receiptMuted};">
    ${
      data.kind === 'quote-intake'
        ? 'Save or print this email as your quote work order. Use your Project ID on the site to sign the agreement or pay the retainer.'
        : 'kind' in data &&
            data.kind === 'agreement' &&
            'depositDue' in data &&
            data.depositDue > 0
          ? 'Keep this work order for your records. If your confirmation email includes a Pay retainer button, use it when you are ready for work to begin.'
          : 'Keep this work order for your records. Terms above were presented in full before signing.'
    }
  </div>
  </div>
</div>`
}

export function renderReceiptPrintDocument(
  data: ReceiptData,
  options?: { siteUrl?: string },
) {
  const siteUrl = (options?.siteUrl ?? 'https://projectbacklight.com').replace(
    /\/$/,
    '',
  )
  const inner = buildReceiptDocumentInnerHtml(data, { siteUrl })
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <base href="${escapeHtml(siteUrl)}/" />
  <title>${escapeHtml(receiptDocumentTitle(data))} — ${escapeHtml(data.receiptId)}</title>
  <style>
    @page { margin: 12mm; }
    body { margin: 0; padding: 24px; background: #ececec; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .pb-receipt-logo { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @media print {
      body { padding: 0; background: #fff; }
      .pb-receipt-doc { box-shadow: none !important; border: none !important; }
    }
  </style>
</head>
<body>${inner}</body>
</html>`
}

export function renderReceiptEmailHtml(
  data: ReceiptData,
  intro?: string,
  siteUrl?: string,
  extraBeforeReceipt?: string,
) {
  const inner = buildReceiptDocumentInnerHtml(data, { siteUrl })
  const lead = intro
    ? `<p style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.6;color:#333;max-width:640px;margin:0 auto 16px;">${escapeHtml(intro)}</p>`
    : ''
  const extra = extraBeforeReceipt ?? ''
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head>
<body style="margin:0;padding:24px 12px;background:#ececec;">
${lead}
${extra}
${inner}
</body>
</html>`
}

export { escapeHtml, money }
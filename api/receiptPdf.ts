import PDFDocument from 'pdfkit'

import {
  buildCommercialAgreementSections,
  buildCommunityAgreementSections,
  carePlanIdFromName,
} from '../src/lib/agreementDocument.js'
import { DEFAULT_CARE_PLAN_ID } from '../src/data/carePlans.js'
import { studioContact } from '../src/data/studio.js'
import { siteConfig } from '../src/config/site.js'
import type { AgreementSection } from '../src/lib/agreementDocument.js'
import {
  formatReceiptDate,
  receiptDocumentKindLabel,
  receiptDocumentTitle,
  type ReceiptData,
} from '../src/lib/receiptTypes.js'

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

function writeWrapped(
  doc: InstanceType<typeof PDFDocument>,
  text: string,
  options?: { fontSize?: number; bold?: boolean; gap?: number },
) {
  const fontSize = options?.fontSize ?? 10
  const gap = options?.gap ?? 6
  if (options?.bold) doc.font('Helvetica-Bold')
  else doc.font('Helvetica')
  doc.fontSize(fontSize).text(text, { align: 'left', lineGap: 2 })
  doc.moveDown(gap / 10)
}

function writeSections(
  doc: InstanceType<typeof PDFDocument>,
  sections: AgreementSection[],
) {
  for (const section of sections) {
    if (section.heading) {
      writeWrapped(doc, section.heading, { fontSize: 12, bold: true, gap: 4 })
    }
    for (const p of section.paragraphs ?? []) {
      writeWrapped(doc, p)
    }
    for (const b of section.bullets ?? []) {
      writeWrapped(doc, `• ${b}`)
    }
    for (const sub of section.subsections ?? []) {
      writeWrapped(doc, sub.label, { bold: true, gap: 2 })
      for (const line of sub.text.split('\n')) {
        if (line.trim()) writeWrapped(doc, `• ${line}`)
      }
    }
    doc.moveDown(0.4)
  }
}

function embedSignature(
  doc: InstanceType<typeof PDFDocument>,
  dataUrl?: string,
) {
  if (!dataUrl?.startsWith('data:image')) return
  const match = /^data:image\/(\w+);base64,(.+)$/s.exec(dataUrl)
  if (!match) return
  const [, , base64] = match
  const buffer = Buffer.from(base64, 'base64')
  try {
    doc.moveDown(0.5)
    doc.font('Helvetica-Bold').fontSize(10).text('Authorized signature')
    doc.image(buffer, { width: 200, fit: [240, 96] })
    doc.moveDown(0.3)
  } catch {
    /* ignore bad image data */
  }
}

export async function receiptPdfBuffer(data: ReceiptData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'LETTER' })
    const chunks: Buffer[] = []
    doc.on('data', (chunk: Buffer) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    doc.font('Helvetica-Bold').fontSize(18).text(siteConfig.name)
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#444')
      .text(studioContact.locationShort)
    doc.text(`${studioContact.email} · ${studioContact.phone}`)
    doc.moveDown(0.8)
    doc.fillColor('#000')

    doc.font('Helvetica-Bold').fontSize(14).text(receiptDocumentTitle(data))
    doc
      .font('Helvetica')
      .fontSize(10)
      .text(
        `${receiptDocumentKindLabel(data)} · ${data.receiptId} · ${formatReceiptDate(data.issuedAt)}`,
      )
    doc.moveDown(0.6)

    writeWrapped(doc, `Client: ${data.name}`, { bold: true })
    writeWrapped(doc, `Email: ${data.email}`)
    writeWrapped(doc, `Phone: ${data.phone}`)
    writeWrapped(doc, `Project: ${data.projectTitle}`)

    if (data.kind === 'agreement' && data.projectId) {
      writeWrapped(doc, `Project ID: ${data.projectId}`)
    }
    if (data.kind === 'payment') {
      writeWrapped(doc, `Amount paid: ${money(data.amount)}`, { bold: true })
      if (data.paymentStatus) writeWrapped(doc, data.paymentStatus)
    }
    if (data.kind === 'quote-intake') {
      if (data.webpageIncludes?.length) {
        writeWrapped(doc, `Website consists of: ${data.webpageIncludes.join(', ')}`)
      }
      writeWrapped(doc, `Estimate total: ${money(data.quoteTotal)}`, {
        bold: true,
      })
      if (data.depositDue) {
        writeWrapped(doc, `Project retainer: ${money(data.depositDue)}`)
      }
    }
    if (data.kind === 'agreement') {
      writeWrapped(doc, `Quote total: ${money(data.quoteTotal)}`, { bold: true })
      writeWrapped(doc, `Project retainer: ${money(data.depositDue)}`)
      if (data.carePlanName) {
        writeWrapped(doc, `After launch: ${data.carePlanName}`)
      }
    }

    const sections = agreementSectionsFor(data)
    if (sections?.length) {
      doc.moveDown(0.5)
      doc.font('Helvetica-Bold').fontSize(11).text('Agreement as read & signed')
      doc.moveDown(0.3)
      writeSections(doc, sections)
    }

    if (
      (data.kind === 'agreement' || data.kind === 'community-agreement') &&
      data.signatureDataUrl
    ) {
      embedSignature(doc, data.signatureDataUrl)
      if (data.signedFullName) {
        writeWrapped(doc, `Signed by: ${data.signedFullName}`)
      }
    }

    doc.moveDown(1)
    doc
      .fontSize(9)
      .fillColor('#666')
      .text('Project Backlight — keep this document for your records.', {
        align: 'center',
      })

    doc.end()
  })
}

export async function receiptPdfBase64(data: ReceiptData) {
  const buffer = await receiptPdfBuffer(data)
  return buffer.toString('base64')
}

export function receiptPdfFilename(data: ReceiptData) {
  const slug = data.projectTitle.replace(/[^\w]+/g, '-').slice(0, 32)
  return `${data.receiptId}-${slug || 'work-order'}.pdf`
}
import type { VercelRequest, VercelResponse } from '@vercel/node'

import { requirePost } from './http.js'
import { receiptPdfBuffer, receiptPdfFilename } from './receiptPdf.js'
import type { ReceiptData } from '../src/lib/receiptTypes.js'

function isReceiptPayload(value: unknown): value is ReceiptData {
  if (!value || typeof value !== 'object') return false
  const kind = (value as { kind?: string }).kind
  if (
    kind !== 'payment' &&
    kind !== 'agreement' &&
    kind !== 'community-agreement' &&
    kind !== 'quote-intake'
  ) {
    return false
  }
  const receiptId = (value as { receiptId?: string }).receiptId
  const projectTitle = (value as { projectTitle?: string }).projectTitle
  return (
    typeof receiptId === 'string' &&
    receiptId.length > 0 &&
    receiptId.length <= 80 &&
    typeof projectTitle === 'string' &&
    projectTitle.length <= 500
  )
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return

  const body = req.body
  const receipt =
    body && typeof body === 'object' && 'receipt' in body
      ? (body as { receipt: unknown }).receipt
      : body

  if (!isReceiptPayload(receipt)) {
    return res.status(400).json({ error: 'Invalid receipt data' })
  }

  try {
    const buffer = await receiptPdfBuffer(receipt)
    const filename = receiptPdfFilename(receipt)
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename.replace(/"/g, '')}"`,
    )
    return res.status(200).send(buffer)
  } catch (error) {
    console.error('[api] generate-receipt-pdf', error)
    return res.status(500).json({ error: 'Could not generate PDF' })
  }
}
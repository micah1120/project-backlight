import { jsPDF } from 'jspdf'

import { buildReceiptDocumentInnerHtml, renderReceiptPrintDocument } from './receiptDocumentHtml'
import type { ReceiptData } from './receiptTypes'

export type {
  AgreementReceiptData,
  CommunityAgreementReceiptData,
  PaymentReceiptData,
  ReceiptData,
} from './receiptTypes'
export {
  createReceiptId,
  formatReceiptDate,
  receiptDocumentKindLabel,
  receiptDocumentTitle,
} from './receiptTypes'
export type { ReceiptAction } from './receiptTypes'

export function downloadReceiptPdf(data: ReceiptData) {
  void downloadReceiptPdfAsync(data)
}

async function downloadReceiptPdfAsync(data: ReceiptData) {
  const wrapper = document.createElement('div')
  wrapper.style.position = 'fixed'
  wrapper.style.left = '-12000px'
  wrapper.style.top = '0'
  wrapper.style.width = '720px'
  wrapper.style.background = '#fff'
  wrapper.innerHTML = buildReceiptDocumentInnerHtml(data)
  document.body.appendChild(wrapper)

  const target = wrapper.querySelector('.pb-receipt-doc') as HTMLElement | null

  try {
    const { default: html2canvas } = await import('html2canvas')
    const canvas = await html2canvas(target ?? wrapper, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    })
    const img = canvas.toDataURL('image/png')
    const doc = new jsPDF({ unit: 'mm', format: 'letter' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 8
    const imgWidth = pageWidth - margin * 2
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    let heightLeft = imgHeight
    let position = margin

    doc.addImage(img, 'PNG', margin, position, imgWidth, imgHeight)
    heightLeft -= pageHeight - margin * 2

    while (heightLeft > 0) {
      position = margin - (imgHeight - heightLeft)
      doc.addPage()
      doc.addImage(img, 'PNG', margin, position, imgWidth, imgHeight)
      heightLeft -= pageHeight - margin * 2
    }

    const slug = data.projectTitle.replace(/[^\w]+/g, '-').slice(0, 40)
    doc.save(`${data.receiptId}-${slug}.pdf`)
  } catch {
    const doc = new jsPDF({ unit: 'mm', format: 'letter' })
    doc.setFontSize(12)
    doc.text('Could not render PDF. Use Print instead.', 20, 30)
    doc.save(`${data.receiptId}.pdf`)
  } finally {
    wrapper.remove()
  }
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
  }, 300)
  return true
}
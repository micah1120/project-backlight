import { jsPDF } from 'jspdf'

import { buildReceiptDocumentInnerHtml, renderReceiptPrintDocument } from './receiptDocumentHtml'
import type { ReceiptData } from './receiptTypes'

export type {
  AgreementReceiptData,
  CommunityAgreementReceiptData,
  PaymentReceiptData,
  QuoteIntakeReceiptData,
  ReceiptData,
} from './receiptTypes'
export {
  createReceiptId,
  formatReceiptDate,
  receiptDocumentKindLabel,
  receiptDocumentTitle,
} from './receiptTypes'
export type { ReceiptAction } from './receiptTypes'

function slugForReceipt(data: ReceiptData) {
  return data.projectTitle.replace(/[^\w]+/g, '-').slice(0, 40)
}

function receiptSiteUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  return undefined
}

function openHtmlInNewTab(html: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 120_000)
  return true
}

/** Full work order in a new tab — view, print, or Save as PDF from the browser. */
export function openReceiptDocument(data: ReceiptData) {
  const html = renderReceiptPrintDocument(data, { siteUrl: receiptSiteUrl() })
  return openHtmlInNewTab(html)
}

export async function downloadReceiptPdf(data: ReceiptData) {
  const slug = slugForReceipt(data)
  const filename = `${data.receiptId}-${slug}.pdf`

  const fromDom = document.querySelector(
    '#studio-receipt .pb-receipt-doc',
  ) as HTMLElement | null

  const wrapper = document.createElement('div')
  let removeWrapper = false
  let target = fromDom

  if (!target) {
    removeWrapper = true
    wrapper.style.position = 'fixed'
    wrapper.style.left = '0'
    wrapper.style.top = '0'
    wrapper.style.width = '720px'
    wrapper.style.zIndex = '-1'
    wrapper.style.opacity = '0'
    wrapper.style.pointerEvents = 'none'
    wrapper.style.background = '#fff'
    wrapper.innerHTML = buildReceiptDocumentInnerHtml(data, {
      siteUrl: receiptSiteUrl(),
    })
    document.body.appendChild(wrapper)
    target = wrapper.querySelector('.pb-receipt-doc') as HTMLElement
  }

  try {
    const { default: html2canvas } = await import('html2canvas')
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

    const canvas = await html2canvas(target ?? wrapper, {
      scale: 1.75,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: 720,
      windowWidth: 720,
      scrollY: 0,
    })

    const img = canvas.toDataURL('image/jpeg', 0.92)
    const doc = new jsPDF({ unit: 'mm', format: 'letter' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 8
    const imgWidth = pageWidth - margin * 2
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    let heightLeft = imgHeight
    let position = margin

    doc.addImage(img, 'JPEG', margin, position, imgWidth, imgHeight)
    heightLeft -= pageHeight - margin * 2

    while (heightLeft > 0) {
      position = margin - (imgHeight - heightLeft)
      doc.addPage()
      doc.addImage(img, 'JPEG', margin, position, imgWidth, imgHeight)
      heightLeft -= pageHeight - margin * 2
    }

    doc.save(filename)
    return { ok: true as const }
  } catch {
    return { ok: false as const, reason: 'failed' as const }
  } finally {
    if (removeWrapper) wrapper.remove()
  }
}

export function printReceiptHtml(data: ReceiptData) {
  const html = renderReceiptPrintDocument(data, { siteUrl: receiptSiteUrl() })
  const iframe = document.createElement('iframe')
  iframe.setAttribute(
    'style',
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none',
  )
  document.body.appendChild(iframe)
  const doc = iframe.contentDocument
  if (!doc) {
    iframe.remove()
    return openHtmlInNewTab(html)
  }
  doc.open()
  doc.write(html)
  doc.close()
  const printFrame = () => {
    iframe.contentWindow?.focus()
    iframe.contentWindow?.print()
    window.setTimeout(() => iframe.remove(), 1000)
  }
  if (iframe.contentWindow?.document.readyState === 'complete') {
    printFrame()
  } else {
    iframe.onload = printFrame
  }
  return true
}
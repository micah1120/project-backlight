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

const DEFAULT_SITE_URL = 'https://projectbacklight.com'

function slugForReceipt(data: ReceiptData) {
  return data.projectTitle.replace(/[^\w]+/g, '-').slice(0, 40)
}

function receiptFilenameBase(data: ReceiptData) {
  return `${data.receiptId}-${slugForReceipt(data)}`
}

function receiptSiteUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  return DEFAULT_SITE_URL
}

async function waitForImages(root: HTMLElement) {
  const images = [...root.querySelectorAll('img')]
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve()
            return
          }
          img.onload = () => resolve()
          img.onerror = () => resolve()
        }),
    ),
  )
}

function writeHtmlToNewTab(html: string): boolean {
  const tab = window.open('about:blank', '_blank')
  if (!tab) return false
  tab.document.open()
  tab.document.write(html)
  tab.document.close()
  tab.opener = null
  tab.focus()
  return true
}

function downloadHtmlFile(html: string, filename: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

/** Full work order in a new tab — view, print, or Save as PDF from the browser. */
export function openReceiptDocument(data: ReceiptData) {
  const html = renderReceiptPrintDocument(data, { siteUrl: receiptSiteUrl() })
  if (writeHtmlToNewTab(html)) return true
  downloadHtmlFile(html, `${receiptFilenameBase(data)}.html`)
  return false
}

async function captureReceiptToPdf(data: ReceiptData, filename: string) {
  const { default: html2canvas } = await import('html2canvas')
  const { jsPDF } = await import('jspdf')
  const siteUrl = receiptSiteUrl()

  const fromDom = document.querySelector(
    '#studio-receipt .pb-receipt-doc',
  ) as HTMLElement | null

  const wrapper = document.createElement('div')
  let removeWrapper = false
  let target = fromDom

  if (!target) {
    removeWrapper = true
    wrapper.style.position = 'fixed'
    wrapper.style.left = '-10000px'
    wrapper.style.top = '0'
    wrapper.style.width = '720px'
    wrapper.style.background = '#fff'
    wrapper.innerHTML = buildReceiptDocumentInnerHtml(data, { siteUrl })
    document.body.appendChild(wrapper)
    target = wrapper.querySelector('.pb-receipt-doc') as HTMLElement
  }

  await waitForImages(target ?? wrapper)
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

  const canvas = await html2canvas(target ?? wrapper, {
    scale: 1.5,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: 720,
    windowWidth: 720,
    height: target?.scrollHeight,
    windowHeight: target?.scrollHeight,
    scrollY: -window.scrollY,
  })

  if (removeWrapper) wrapper.remove()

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
}

async function downloadPdfFromApi(data: ReceiptData, filename: string) {
  const response = await fetch('/api/generate-receipt-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ receipt: data }),
  })
  if (!response.ok) return false
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
  return true
}

/** Download matches on-screen work order (canvas). Server PDF is fallback only. */
export async function downloadReceiptPdf(data: ReceiptData) {
  const filename = `${receiptFilenameBase(data)}.pdf`

  try {
    await captureReceiptToPdf(data, filename)
    return { ok: true as const }
  } catch (error) {
    console.warn('[receipt] canvas pdf failed', error)
  }

  try {
    if (await downloadPdfFromApi(data, filename)) {
      return { ok: true as const }
    }
  } catch {
    /* ignore */
  }

  const html = renderReceiptPrintDocument(data, { siteUrl: receiptSiteUrl() })
  if (writeHtmlToNewTab(html)) {
    return { ok: false as const, reason: 'opened_tab' as const }
  }
  return { ok: false as const, reason: 'failed' as const }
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
    return writeHtmlToNewTab(html)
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
import { Download, Printer, X } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

import { ReceiptView } from '@/components/receipt/ReceiptView'
import {
  downloadReceiptPdf,
  printReceiptHtml,
  type ReceiptAction,
  type ReceiptData,
} from '@/lib/receipts'
import { cn } from '@/lib/utils'

type ShowReceiptOptions = {
  data: ReceiptData
  primaryAction?: ReceiptAction
}

type TransactionReceiptContextValue = {
  showReceipt: (options: ShowReceiptOptions) => void
  closeReceipt: () => void
  isOpen: boolean
}

const TransactionReceiptContext =
  createContext<TransactionReceiptContextValue | null>(null)

export function useTransactionReceipt() {
  const value = useContext(TransactionReceiptContext)
  if (!value) {
    throw new Error(
      'useTransactionReceipt must be used within TransactionReceiptProvider',
    )
  }
  return value
}

export function TransactionReceiptProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [data, setData] = useState<ReceiptData | null>(null)
  const [primaryAction, setPrimaryAction] = useState<ReceiptAction | undefined>()
  const titleId = useId()

  const closeReceipt = useCallback(() => {
    setOpen(false)
    setData(null)
    setPrimaryAction(undefined)
  }, [])

  const showReceipt = useCallback((options: ShowReceiptOptions) => {
    setData(options.data)
    setPrimaryAction(options.primaryAction)
    setOpen(true)
  }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeReceipt()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, closeReceipt])

  return (
    <TransactionReceiptContext.Provider
      value={{ showReceipt, closeReceipt, isOpen: open }}
    >
      {children}
      {open && data
        ? createPortal(
            <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-6 sm:items-center sm:py-10">
              <button
                type="button"
                aria-label="Close receipt"
                className="absolute inset-0 cursor-default"
                onMouseDown={closeReceipt}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 w-full max-w-lg rounded-2xl bg-white px-5 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:px-8 sm:py-9"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={closeReceipt}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>

                <p
                  id={titleId}
                  className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase"
                >
                  Your copy
                </p>
                <h2 className="font-heading mt-2 text-center text-2xl text-black sm:text-3xl">
                  {data.kind === 'payment'
                    ? 'Payment recorded'
                    : 'Agreement signed'}
                </h2>
                <p className="mt-2 text-center text-sm leading-7 text-[#666]">
                  View, print, or download a PDF for your records.
                </p>

                <ReceiptView data={data} className="mt-6" id="studio-receipt" />

                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => printReceiptHtml(data)}
                    className={actionClass('secondary')}
                  >
                    <Printer className="size-4" aria-hidden />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadReceiptPdf(data)}
                    className={actionClass('secondary')}
                  >
                    <Download className="size-4" aria-hidden />
                    Download PDF
                  </button>
                  {primaryAction ? (
                    <button
                      type="button"
                      onClick={() => {
                        primaryAction.onClick()
                      }}
                      className={actionClass('primary')}
                    >
                      {primaryAction.label}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={closeReceipt}
                    className={cn(
                      actionClass('secondary'),
                      primaryAction ? 'sm:ml-auto' : 'sm:flex-1',
                    )}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </TransactionReceiptContext.Provider>
  )
}

function actionClass(variant: 'primary' | 'secondary') {
  return cn(
    'inline-flex items-center justify-center gap-2 px-4 py-3 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors',
    variant === 'primary'
      ? 'bg-black text-white hover:bg-[#7a7a7a]'
      : 'border border-[#ddd] text-black hover:border-black',
  )
}
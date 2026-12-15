import { buildReceiptDocumentInnerHtml } from '@/lib/receiptDocumentHtml'
import type { ReceiptData } from '@/lib/receipts'
import { cn } from '@/lib/utils'

type ReceiptViewProps = {
  data: ReceiptData
  className?: string
  id?: string
}

export function ReceiptView({ data, className, id }: ReceiptViewProps) {
  const html = buildReceiptDocumentInnerHtml(data)

  return (
    <div
      id={id}
      className={cn(
        'text-left [&_.pb-receipt-doc]:mx-auto [&_.pb-receipt-doc]:w-full [&_.pb-receipt-doc]:max-w-none [&_.pb-receipt-doc]:border-0 [&_.pb-receipt-doc]:shadow-none',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
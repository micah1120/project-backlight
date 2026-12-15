import type { AgreementSection } from '@/lib/agreementDocument'
import { cn } from '@/lib/utils'

type AgreementDocumentViewProps = {
  title: string
  sections: AgreementSection[]
  className?: string
}

export function AgreementDocumentView({
  title,
  sections,
  className,
}: AgreementDocumentViewProps) {
  return (
    <div
      className={cn(
        'space-y-3 text-left text-sm leading-7 text-[#444]',
        className,
      )}
    >
      <p className="font-display text-xs font-bold tracking-[0.18em] text-[#7a7a7a] uppercase">
        {title}
      </p>
      {sections.map((section, index) => (
        <section
          key={index}
          className="space-y-3 rounded-xl border border-[#eee] bg-[#fafafa] p-4 sm:p-5"
        >
          {section.heading ? (
            <h3 className="font-heading text-lg text-black">{section.heading}</h3>
          ) : null}
          {section.paragraphs?.map((paragraph, pIndex) => (
            <p key={`${index}-${pIndex}`}>{paragraph}</p>
          ))}
          {section.bullets?.length ? (
            <ul className="list-disc space-y-1 pl-5">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          ) : null}
          {section.subsections?.map((sub) => (
            <div key={sub.label}>
              <p className="font-semibold text-black">{sub.label}</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                {sub.text.split('\n').map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
import { studioStatementSection } from '@/data/studio'

export function StudioStatement() {
  return (
    <section className="mx-auto max-w-[980px] px-6 pt-16 text-center md:pt-20 lg:pt-[90px]">
      <p className="text-sm font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
        {studioStatementSection.eyebrow}
      </p>
      <h2 className="font-heading mt-5 text-[21px] leading-[1.6] tracking-[-0.1px] text-black md:text-2xl lg:text-[30px]">
        {studioStatementSection.body}
      </h2>
    </section>
  )
}

import { CUSTOM_SHOP_MAX_PRODUCTS, shopCommercePolicy } from '@/data/shopCommerce'

type Variant = 'card' | 'compact'

export function ShopCommerceGuide({ variant = 'card' }: { variant?: Variant }) {
  const { headline, summary, customIncludes, shopifyWhen, singleProduct } =
    shopCommercePolicy

  if (variant === 'compact') {
    return (
      <p className="text-sm leading-6 text-[#555]">
        <span className="font-semibold text-black">{headline}.</span> {summary}
      </p>
    )
  }

  return (
    <div className="rounded-xl border border-[#e8e8e8] bg-white px-4 py-5 sm:px-5">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
        Commerce approach
      </p>
      <p className="font-display mt-2 text-lg font-bold text-black">{headline}</p>
      <p className="mt-2 text-sm leading-7 text-[#555]">{summary}</p>
      <p className="mt-3 text-sm leading-6 text-[#666]">{singleProduct}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] text-black uppercase">
            Custom stack (≤{CUSTOM_SHOP_MAX_PRODUCTS} products)
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-6 text-[#555]">
            {customIncludes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] text-black uppercase">
            Shopify (larger store)
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-6 text-[#555]">
            {shopifyWhen.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
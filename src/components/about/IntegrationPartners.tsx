import { useEffect, useState } from 'react'

const partners: { slug: string; name: string; hint: string }[] = [
  { slug: 'stripe', name: 'Stripe', hint: 'Payments, deposits, and checkout' },
  { slug: 'paypal', name: 'PayPal', hint: 'Alternative checkout and invoices' },
  { slug: 'shopify', name: 'Shopify', hint: 'Larger shops and catalogs' },
  { slug: 'square', name: 'Square', hint: 'Payments and ordering' },
  { slug: 'doordash', name: 'DoorDash', hint: 'Third-party delivery handoff' },
  { slug: 'ubereats', name: 'Uber Eats', hint: 'Delivery and pickup handoff' },
  { slug: 'airbnb', name: 'Airbnb', hint: 'Stays and short-term rentals' },
  { slug: 'bookingdotcom', name: 'Booking.com', hint: 'Hospitality bookings and inquiries' },
  { slug: 'tripadvisor', name: 'Tripadvisor', hint: 'Reviews and travel discovery' },
  { slug: 'calendly', name: 'Calendly', hint: 'Scheduling and appointments' },
  { slug: 'typeform', name: 'Typeform', hint: 'Intake forms and questionnaires' },
  { slug: 'twilio', name: 'Twilio', hint: 'SMS alerts and confirmations' },
  { slug: 'resend', name: 'Resend', hint: 'Transactional email from your site' },
  { slug: 'mailchimp', name: 'Mailchimp', hint: 'Email lists and campaigns' },
  { slug: 'fedex', name: 'FedEx', hint: 'Shipping rates and labels' },
  { slug: 'ups', name: 'UPS', hint: 'Shipping rates and labels' },
  { slug: 'google', name: 'Google', hint: 'Maps, sign-in, and business tools' },
  { slug: 'googleanalytics', name: 'Google Analytics', hint: 'Traffic and conversion reporting' },
  { slug: 'mapbox', name: 'Mapbox', hint: 'Service areas and custom maps' },
  { slug: 'meta', name: 'Meta', hint: 'Facebook and Instagram embeds' },
  { slug: 'yelp', name: 'Yelp', hint: 'Local reviews and business pages' },
  { slug: 'hubspot', name: 'HubSpot', hint: 'CRM and lead routing webhooks' },
  { slug: 'zapier', name: 'Zapier', hint: 'Automations between your tools' },
  { slug: 'youtube', name: 'YouTube', hint: 'Video embeds and channel links' },
]

const tooltipClass =
  'pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-20 w-max max-w-[13rem] -translate-x-1/2 rounded-md bg-[#111] px-2.5 py-1.5 text-center text-[11px] font-medium leading-snug text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-expanded:opacity-100'

export function IntegrationPartners() {
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('[data-integration]')) return
      setOpen(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="mt-10">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#9a9a9a] uppercase">
        Examples we connect
      </p>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-6 sm:gap-x-8">
        {partners.map((partner) => {
          const expanded = open === partner.slug
          return (
            <li key={partner.slug}>
              <button
                type="button"
                data-integration=""
                aria-expanded={expanded}
                aria-label={partner.name}
                onClick={() =>
                  setOpen((current) =>
                    current === partner.slug ? null : partner.slug,
                  )
                }
                className="group relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-1 outline-none focus-visible:ring-2 focus-visible:ring-[#111] focus-visible:ring-offset-2"
              >
                <img
                  src={`/integrations/${partner.slug}.svg`}
                  alt=""
                  width={120}
                  height={28}
                  className="h-7 w-auto max-w-[7.5rem] opacity-45 grayscale transition-opacity duration-200 group-hover:opacity-70 group-focus-visible:opacity-70 group-aria-expanded:opacity-70"
                  loading="lazy"
                  decoding="async"
                />
                <span role="tooltip" className={tooltipClass}>
                  <span className="block font-semibold">{partner.name}</span>
                  <span className="mt-0.5 block font-normal text-white/90">
                    {partner.hint}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

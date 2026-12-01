/**
 * Static KPure Pakistan business metadata.
 * Kept isolated so client components never pull full catalog payloads into browser bundles.
 */
const envSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '')

export const SITE_INFO = {
  brand: 'KPure',
  brandFull: 'KPure Pakistan',
  tagline: '7-Stage Water Filtration & Domestic RO Systems',
  domain: envSiteUrl || 'https://kpure.pk',
  whatsappNumber: '923048205829',
  whatsappDisplay: '0304-8205829',
  whatsappLink: 'https://wa.me/923048205829',
  email: 'info@kpure.pk',
  branch: {
    city: 'Lahore Branch (Main Hub)',
    shortCity: 'Lahore',
    role: 'Sales Showroom, Water Quality Lab & Nationwide Dispatch',
    address: '91-A Ferozpur Road, Lahore',
    phones: ['0304-8205829', '042-37502222'],
    whatsapp: '923048205829',
    hours: 'Sat – Thu: 9:00 AM – 7:00 PM PKT',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=91-A+Ferozpur+Road+Lahore',
  },
  serviceHighlights: [
    {
      title: 'Lahore Showroom & Water Lab',
      detail: '91-A Ferozpur Road, Lahore',
      meta: 'Complimentary TDS & pH sample testing · Sat – Thu, 9 AM – 7 PM',
    },
    {
      title: 'Nationwide Courier Dispatch',
      detail: 'Tracked 1–4 Working Day Delivery',
      meta: 'Protective foam-packed systems shipped from Lahore across Pakistan',
    },
    {
      title: 'Direct Technical & Sales Desk',
      detail: '0304-8205829 · 042-37502222',
      meta: 'Direct installation advice, cartridge care & bulk trade inquiries',
    },
  ],
}

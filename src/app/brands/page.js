import BrandsClient from './BrandsClient'
import { getBrandsList } from '../../lib/catalog'
import { SITE_INFO } from '../../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'

export const metadata = {
  title: 'KPure Brand & Vietnam Manufacturing Quality | KPure Pakistan',
  description:
    'Discover how KPure 100 GPD 7-stage RO plants are engineered in Vietnam by Kaizen Hitech and supported from our Lahore branch across Pakistan.',
  alternates: { canonical: `${SITE_INFO.domain}/brands` },
  openGraph: {
    title: 'KPure Brand & Manufacturing | KPure Pakistan',
    description:
      'Single-factory Vietnam reverse osmosis quality backed by KPure Lahore technical testing and spares.',
    url: `${SITE_INFO.domain}/brands`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KPure Brand & Manufacturing | KPure Pakistan',
    description: 'Single-factory Vietnam reverse osmosis systems from KPure Lahore.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function BrandsPage() {
  const allBrands = getBrandsList()
  return <BrandsClient allBrands={allBrands} />
}

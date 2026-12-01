import './globals.css'
import '../styles/catalog.css'
import Script from 'next/script'
import { Inter, Space_Grotesk } from 'next/font/google'
import { preconnect } from 'react-dom'
import { getR2Base } from '../lib/r2Image.mjs'
import { getCloudflareBeaconToken } from '../lib/cloudflare'
import { SITE_INFO } from '../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../lib/seo'
import { CartProvider } from '../context/CartContext'
import LazyCartDrawer from '../components/cart/LazyCartDrawer'
import FloatingWhatsApp from '../components/common/FloatingWhatsApp'
import NavigationProgress from '../components/common/NavigationProgress'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(SITE_INFO.domain),
  applicationName: SITE_INFO.brandFull,
  title: 'KPure Pakistan — 7-Stage Domestic Reverse Osmosis Systems',
  description:
    'Vietnam-manufactured KPure 100 GPD 7-stage RO plants for Pakistani homes, supported by complimentary Lahore branch water testing and free nationwide courier delivery.',
  keywords:
    'KPure RO plant, KPure Pakistan, 100 GPD 7 stage RO plant, domestic RO Lahore, Kaizen Hitech Vietnam RO',
  authors: [{ name: SITE_INFO.brandFull, url: SITE_INFO.domain }],
  creator: SITE_INFO.brandFull,
  publisher: SITE_INFO.brandFull,
  icons: {
    icon: [
      {
        url: '/favicon.ico',
        sizes: '16x16 32x32 48x48 256x256',
        type: 'image/x-icon',
      },
      { url: '/icons/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icons/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icons/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/favicon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: [{ url: '/favicon.ico', type: 'image/x-icon' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: SITE_INFO.brand,
    statusBarStyle: 'default',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: SITE_INFO.domain,
    siteName: SITE_INFO.brandFull,
    title: 'KPure Pakistan — 7-Stage Domestic Reverse Osmosis Systems',
    description:
      'Compare KPure Stand & Pressure Gauge and Wall Hanging 100 GPD 7-stage RO plants with 1-year pump warranty and free nationwide delivery.',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KPure Pakistan — 7-Stage Domestic Reverse Osmosis Systems',
    description:
      'Compare KPure Stand & Pressure Gauge and Wall Hanging 100 GPD 7-stage RO plants from our Lahore branch.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0D2137',
}

export default function RootLayout({ children }) {
  const r2Origin = getR2Base()
  if (r2Origin) preconnect(r2Origin)
  const beaconToken = getCloudflareBeaconToken()

  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body>
        <NavigationProgress />
        <CartProvider>
          {children}
          <LazyCartDrawer />
          <FloatingWhatsApp />
        </CartProvider>

        {beaconToken ? (
          <Script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: beaconToken })}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  )
}

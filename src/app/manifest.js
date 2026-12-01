import { SITE_INFO } from '../lib/siteInfo'

export default function manifest() {
  return {
    name: `${SITE_INFO.brandFull} — 7-Stage Water Filtration Systems`,
    short_name: 'KPure',
    description:
      'Vietnam-manufactured 100 GPD 7-stage domestic reverse osmosis water plants from KPure, distributed from Lahore with nationwide delivery.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0D2137',
    lang: 'en-PK',
    icons: [
      { src: '/icons/favicon-48x48.png', sizes: '48x48', type: 'image/png', purpose: 'any' },
      { src: '/icons/favicon-96x96.png', sizes: '96x96', type: 'image/png', purpose: 'any' },
      { src: '/icons/favicon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/favicon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/icons/icon-512x512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}

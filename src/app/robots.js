import { SITE_INFO } from '../lib/catalog'

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_INFO.domain}/sitemap.xml`,
    host: SITE_INFO.domain,
  }
}

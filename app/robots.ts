import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /go/ are outbound affiliate redirects: never index, never crawl.
        disallow: ['/api/', '/admin/', '/go/'],
      },
    ],
    sitemap: 'https://titippilih.id/sitemap.xml',
    host: 'https://titippilih.id',
  }
}

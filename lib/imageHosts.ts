// Hosts next/image may load. An image from any other host crashes the page that
// renders it, so the product API rejects those URLs with this same list.
export const IMAGE_HOSTS = [
  'images.tokopedia.net',
  'img.tokopedia.net',
  'cf.shopee.co.id',
  'down-id.img.susercontent.com',
  'images.tokopedia.com',
  'sg-live.slatic.net',
  'www.apple.com',
  'res.cloudinary.com',
  '*.amazonaws.com',
  'picsum.photos',
  'fastly.picsum.photos',
  'images.unsplash.com',
  'fdn.gsmarena.com',
  'fdn2.gsmarena.com',
  'cdn.gsmarena.com',
  'img.global.news.samsung.com',
  'images.samsung.com',
]

export function isAllowedImageHost(hostname: string): boolean {
  return IMAGE_HOSTS.some((allowed) =>
    allowed.startsWith('*.')
      ? hostname.split('.').slice(1).join('.') === allowed.slice(2)
      : hostname === allowed,
  )
}

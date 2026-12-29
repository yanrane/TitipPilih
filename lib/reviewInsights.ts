/**
 * True when a review has a real product affiliate destination (not the
 * placeholder marketplace homepage used by editorial guide articles).
 */
export function isProductAffiliateUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
    return parsed.pathname !== '/' && parsed.pathname !== ''
  } catch {
    return false
  }
}

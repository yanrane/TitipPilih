import Script from 'next/script'

// Self-hosted Umami instance (Hostinger VPS) + website ID for titippilih.id.
// Override with NEXT_PUBLIC_UMAMI_SCRIPT_URL / NEXT_PUBLIC_UMAMI_WEBSITE_ID if needed.
const DEFAULT_UMAMI_SCRIPT_URL =
  'https://umami-analytics-lkhg.srv1686942.hstgr.cloud/script.js'
const DEFAULT_UMAMI_WEBSITE_ID = '930f1ed6-e70c-4d10-83f6-6406a6464cbb'

export function UmamiAnalytics() {
  const scriptUrl =
    process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() || DEFAULT_UMAMI_SCRIPT_URL
  const websiteId =
    process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() || DEFAULT_UMAMI_WEBSITE_ID

  if (!scriptUrl || !websiteId) {
    return null
  }

  return (
    <Script
      id="umami-analytics"
      src={scriptUrl}
      data-website-id={websiteId}
      strategy="afterInteractive"
    />
  )
}

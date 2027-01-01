import type { Prisma } from '@prisma/client'

// ---------------------------------------------------------------------------
// Bot / crawler detection for /go/[slug]
//
// Two layers:
//   1. User-Agent tokens (isBotUserAgent) — also mirrored to SQL so rows that
//      were stored before this existed are classified without a DB migration.
//   2. Request signals (detectBotRequest) — cheap header checks that catch
//      headless browsers / scripts spoofing an ordinary Chrome User-Agent,
//      which UA matching alone cannot see.
//
// Rule of thumb: never flag real mobile/desktop navigations, including in-app
// browsers from Instagram, TikTok, Facebook, WhatsApp (they may omit some
// sec-fetch-* headers, but always send a normal Accept: …text/html and an
// Accept-Language header when the user opens a link).
// ---------------------------------------------------------------------------

// Lowercase substrings that only appear in non-human User-Agents. In-app
// browsers (Instagram, FBAN/FBAV, TikTok, Line, YaBrowser) are real shoppers
// and must never match — that is why we use 'yandexbot' (crawler), not
// 'yandex', and never bare vendor names that also ship a browser.
// "http" covers "+http://…" crawler signatures plus okhttp, aiohttp, httpx,
// go-http-client. "node" covers node-fetch / undici-style scripts.
// Avoid "%" and "_" here: these strings are also used in SQL ILIKE.
const BOT_UA_TOKENS = [
  // Generic crawler words (covers Googlebot, bingbot, GPTBot, ClaudeBot, Bytespider, PetalBot, TelegramBot, Slackbot, …)
  'bot', 'crawl', 'spider', 'slurp',
  // Headless browsers and automation harnesses
  'headless', 'phantomjs', 'puppeteer', 'playwright', 'selenium', 'lighthouse', 'scrapy',
  'inspectiontool',
  // HTTP clients / scripts — no real browser sends these
  'http', 'curl', 'wget', 'python', 'java/', 'libwww', 'axios', 'node', 'undici', 'ruby',
  'guzzle', 'postman', 'insomnia',
  // Link-preview fetchers and read-aloud (never a user's browser navigation)
  'facebookexternalhit', 'facebookcatalog', 'meta-external', 'whatsapp', 'preview',
  'embedly', 'google-read-aloud', 'mediapartners',
  // Uptime / synthetic monitors
  'uptime', 'pingdom', 'monitor', 'vercel',
  // AI & SEO crawlers whose UA does not always contain "bot"/"spider"
  'gptbot', 'claudebot', 'claude-web', 'anthropic', 'perplexitybot', 'bytespider',
  'ahrefs', 'semrush', 'dataforseo', 'dotbot', 'yandexbot', 'baiduspider', 'applebot',
  'duckduckbot', 'amazonbot', 'ccbot', 'google-extended', 'petalbot', 'bingbot',
]

/** A missing User-Agent counts as a bot: every real browser sends one. */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent?.trim()) return true
  const ua = userAgent.toLowerCase()
  return BOT_UA_TOKENS.some((token) => ua.includes(token))
}

/** SQL twin of isBotUserAgent, so clicks already in the DB are classified without a migration. */
export const botClickWhere: Prisma.AffiliateClickWhereInput = {
  OR: [
    { userAgent: null },
    { userAgent: '' },
    ...BOT_UA_TOKENS.map((token) => ({
      userAgent: { contains: token, mode: 'insensitive' as const },
    })),
  ],
}

export const humanClickWhere: Prisma.AffiliateClickWhereInput = { NOT: botClickWhere }

// ---------------------------------------------------------------------------
// Request-level signals (headers + method)
// ---------------------------------------------------------------------------

export type BotSignal =
  | 'method' // HEAD/POST/OPTIONS reached the click logger: crawlers, never a link click
  | 'user-agent' // UA matched the bot token list, or was missing
  | 'prefetch' // browser/crawler declared a prefetch/preview/prerender request
  | 'accept-language' // real browsers almost always send Accept-Language
  | 'sec-fetch' // sec-fetch-* present but not a top-level document navigation
  | 'accept' // no sec-fetch-* and Accept does not ask for an HTML document

export interface BotCheckRequest {
  method?: string | null
  headers: { get(name: string): string | null }
}

// Headers a browser/crawler sets when it is not doing a real user navigation.
const PREFETCH_HEADERS = ['purpose', 'x-purpose', 'sec-purpose', 'x-moz'] as const
const PREFETCH_VALUES = ['prefetch', 'preview', 'prerender'] as const

const SEC_FETCH_HEADERS = ['sec-fetch-dest', 'sec-fetch-mode', 'sec-fetch-site', 'sec-fetch-user'] as const

/**
 * Returns the first bot signal matched, or null when the request looks like a
 * real human link click. Order is cheapest / most decisive first.
 */
export function detectBotRequest(request: BotCheckRequest): BotSignal | null {
  const { headers } = request

  // 1. Only GET is a link click. Next.js also routes HEAD to GET handlers, so
  //    this is where HEAD probes land; prefetch/OPTIONS/POST never are a click.
  const method = (request.method ?? 'GET').toUpperCase()
  if (method !== 'GET') return 'method'

  // 2. User-Agent token list (also catches missing UA).
  if (isBotUserAgent(headers.get('user-agent'))) return 'user-agent'

  // 3. Prefetch / preview / prerender declarations.
  for (const name of PREFETCH_HEADERS) {
    const value = headers.get(name)?.toLowerCase()
    if (value && PREFETCH_VALUES.some((token) => value.includes(token))) return 'prefetch'
  }

  // 4. Accept-Language: Chrome, Safari, WebView (IG/TikTok/FB) all send it.
  //    Scripts and many headless setups omit it.
  if (!headers.get('accept-language')?.trim()) return 'accept-language'

  // 5. Fetch metadata. Modern browsers send sec-fetch-* on every navigation:
  //    dest=document, mode=navigate. A prefetch/iframe/script/fetch() call is
  //    dest=empty or mode=no-cors/cors, which no click produces.
  //    Older Safari (< 16.4) and some in-app webviews send no sec-fetch-* at
  //    all — for those, fall back to Accept (a real navigation always asks
  //    for text/html; fetch()/scripts typically send */* or application/json).
  const hasSecFetch = SEC_FETCH_HEADERS.some((name) => headers.get(name) !== null)
  if (hasSecFetch) {
    const dest = headers.get('sec-fetch-dest')?.toLowerCase()
    const mode = headers.get('sec-fetch-mode')?.toLowerCase()
    if (dest !== 'document' || mode !== 'navigate') return 'sec-fetch'
  } else {
    const accept = headers.get('accept')?.toLowerCase() ?? ''
    if (!accept.includes('text/html')) return 'accept'
  }

  return null
}

const BOT_TAG_MAX_UA_LENGTH = 1024

/**
 * Stored `AffiliateClick.userAgent` for a request: the original UA untouched
 * for humans, and the original UA plus a ` [bot:<signal>]` marker for bots.
 * The marker keeps the forensic reason without a DB migration, and the
 * existing SQL twin (`botClickWhere` matches the 'bot' token) automatically
 * counts marked rows as bots in the admin summary.
 */
export function tagBotUserAgent(userAgent: string | null | undefined, signal: BotSignal): string {
  const base = (userAgent?.trim() ?? '').slice(0, BOT_TAG_MAX_UA_LENGTH)
  const marker = `[bot:${signal}]`
  return base ? `${base} ${marker}` : marker
}

/** One-call helper for route handlers: classify a click and what to store. */
export function analyzeClickRequest(request: BotCheckRequest): {
  signal: BotSignal | null
  storedUserAgent: string | null
} {
  const userAgent = request.headers.get('user-agent')
  const signal = detectBotRequest(request)
  return {
    signal,
    storedUserAgent: signal ? tagBotUserAgent(userAgent, signal) : userAgent,
  }
}

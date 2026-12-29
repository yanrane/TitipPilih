import type { Prisma } from '@prisma/client'

// Lowercase substrings that only appear in non-human User-Agents. In-app browsers
// (Instagram, FBAN/FBAV, TikTok, Line) are real shoppers and must never match.
// "http" covers "+http://…" crawler signatures plus okhttp, aiohttp, httpx, go-http-client.
// Avoid "%" and "_" here: these strings are also used in SQL ILIKE.
// ponytail: UA-only, so bots posing as normal Chrome count as human; add Vercel BotID
// or an ipHash rate rule if human clicks still look inflated.
const BOT_UA_TOKENS = [
  'bot', 'crawl', 'spider', 'slurp', 'http', 'scrapy',
  'headless', 'phantomjs', 'puppeteer', 'playwright', 'selenium', 'lighthouse',
  'facebookexternalhit', 'facebookcatalog', 'meta-external', 'whatsapp', 'preview',
  'embedly', 'inspectiontool', 'google-read-aloud', 'mediapartners',
  'curl', 'wget', 'python', 'java/', 'libwww', 'axios', 'node', 'undici', 'ruby',
  'guzzle', 'postman', 'insomnia', 'uptime', 'pingdom', 'monitor', 'vercel',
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

import assert from 'node:assert/strict'
import {
  analyzeClickRequest,
  detectBotRequest,
  isBotUserAgent,
  tagBotUserAgent,
} from '../lib/botDetection'

// ---------------------------------------------------------------------------
// 1. User-Agent token list
// ---------------------------------------------------------------------------

const botUserAgents = [
  null,
  '',
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
  'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com',
  'Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)',
  'Mozilla/5.0 (compatible; PetalBot; +https://webmaster.petalsearch.com/site/petalbot)',
  'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
  'Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)',
  'Mozilla/5.0 (compatible; DataForSeoBot/1.0; +https://dataforseo.com)',
  'Mozilla/5.0 (compatible; DotBot/1.2; +https://opensiteexplorer.org/dotbot)',
  'Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)',
  'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
  'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)',
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  'meta-externalagent/1.1',
  'WhatsApp/2.23.20.0',
  'TelegramBot (like TwitterBot)',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Playwright/1.40',
  'curl/8.4.0',
  'Wget/1.21.4',
  'python-requests/2.31.0',
  'Go-http-client/2.0',
  'okhttp/4.12.0',
  'axios/1.6.0',
  'node',
  'node-fetch/3.0',
]
for (const ua of botUserAgents) assert.equal(isBotUserAgent(ua), true, `should be bot UA: ${ua}`)

const humanUserAgents = [
  'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0',
  // Yandex Browser is a real browser — must NOT be caught by the YandexBot token.
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 YaBrowser/24.7.0.0 Safari/537.36',
  // In-app browsers
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 334.0.0.27.90 (iPhone14,5; iOS 17_5; id_ID)',
  'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/468.0.0.0;]',
  'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36 musical_ly_2023 BytedanceWebview/d8a21c6',
]
for (const ua of humanUserAgents) assert.equal(isBotUserAgent(ua), false, `should be human UA: ${ua}`)

// ---------------------------------------------------------------------------
// 2. Request-level signals
// ---------------------------------------------------------------------------

type HeaderInit = Record<string, string | undefined>

function makeRequest(method: string, headers: HeaderInit) {
  const lower = new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]))
  return {
    method,
    headers: { get: (name: string) => lower.get(name.toLowerCase()) ?? null },
  }
}

const CHROME_ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
const SAFARI_IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const INSTAGRAM_IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 334.0.0.27.90 (iPhone14,5; iOS 17_5; id_ID)'
const FACEBOOK_ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/468.0.0.0;]'
const TIKTOK_ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36 musical_ly_2023 BytedanceWebview/d8a21c6'
const NAV_ACCEPT =
  'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8'

// Real user clicking a /go/ link — must all return null (human).
const humanRequests: Array<[string, HeaderInit]> = [
  [
    'Chrome Android',
    {
      'user-agent': CHROME_ANDROID_UA,
      accept: NAV_ACCEPT,
      'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'same-origin',
      'sec-fetch-user': '?1',
    },
  ],
  [
    'Safari iOS 18 (sec-fetch present)',
    {
      'user-agent': SAFARI_IOS_UA,
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'id-ID,id;q=0.9',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'same-origin',
    },
  ],
  [
    'Safari iOS 16.2 (no sec-fetch-* at all)',
    {
      'user-agent': SAFARI_IOS_UA,
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'en-US,en;q=0.9',
    },
  ],
  [
    'Instagram in-app iOS',
    {
      'user-agent': INSTAGRAM_IOS_UA,
      accept: NAV_ACCEPT,
      'accept-language': 'id-ID,id;q=0.9',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'none',
    },
  ],
  [
    'Instagram in-app iOS (webview without sec-fetch)',
    {
      'user-agent': INSTAGRAM_IOS_UA,
      accept: NAV_ACCEPT,
      'accept-language': 'id-ID,id;q=0.9',
    },
  ],
  [
    'Facebook in-app Android',
    {
      'user-agent': FACEBOOK_ANDROID_UA,
      accept: NAV_ACCEPT,
      'accept-language': 'id-ID,id;q=0.9',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'same-origin',
    },
  ],
  [
    'TikTok in-app Android (no sec-fetch)',
    {
      'user-agent': TIKTOK_ANDROID_UA,
      accept: NAV_ACCEPT,
      'accept-language': 'id-ID,id;q=0.9',
    },
  ],
  [
    'WhatsApp in-app (Chrome custom tab)',
    {
      'user-agent': CHROME_ANDROID_UA,
      accept: NAV_ACCEPT,
      'accept-language': 'id-ID,id;q=0.9',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'cross-site',
    },
  ],
]
for (const [label, headers] of humanRequests) {
  assert.equal(detectBotRequest(makeRequest('GET', headers)), null, `should be human: ${label}`)
}

// Spoofed / automated requests — normal Chrome UA on purpose, caught by headers.
const chromeHeaders = humanRequests[0][1]
const botRequests: Array<[string, string, HeaderInit, string]> = [
  ['HEAD probe', 'HEAD', chromeHeaders, 'method'],
  ['POST', 'POST', chromeHeaders, 'method'],
  ['missing Accept-Language', 'GET', { ...chromeHeaders, 'accept-language': undefined }, 'accept-language'],
  ['blank Accept-Language', 'GET', { ...chromeHeaders, 'accept-language': '   ' }, 'accept-language'],
  ['Sec-Purpose prefetch', 'GET', { ...chromeHeaders, 'sec-purpose': 'prefetch' }, 'prefetch'],
  ['Purpose prefetch', 'GET', { ...chromeHeaders, purpose: 'prefetch' }, 'prefetch'],
  ['X-Purpose preview', 'GET', { ...chromeHeaders, 'x-purpose': 'preview' }, 'prefetch'],
  ['X-Moz prefetch', 'GET', { ...chromeHeaders, 'x-moz': 'prefetch' }, 'prefetch'],
  [
    'sec-fetch dest empty (fetch/XHR)',
    'GET',
    { ...chromeHeaders, 'sec-fetch-dest': 'empty', 'sec-fetch-mode': 'cors' },
    'sec-fetch',
  ],
  [
    'sec-fetch dest document but mode no-cors',
    'GET',
    { ...chromeHeaders, 'sec-fetch-mode': 'no-cors' },
    'sec-fetch',
  ],
  [
    'sec-fetch dest image (iframe/img hotlink)',
    'GET',
    { ...chromeHeaders, 'sec-fetch-dest': 'image' },
    'sec-fetch',
  ],
  [
    'no sec-fetch, Accept */*',
    'GET',
    {
      'user-agent': CHROME_ANDROID_UA,
      accept: '*/*',
      'accept-language': 'id-ID,id;q=0.9',
    },
    'accept',
  ],
  [
    'no sec-fetch, Accept missing',
    'GET',
    { 'user-agent': CHROME_ANDROID_UA, 'accept-language': 'id-ID,id;q=0.9' },
    'accept',
  ],
  [
    'HeadlessChrome UA with perfect headers → UA check',
    'GET',
    {
      ...chromeHeaders,
      'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/120.0.0.0 Safari/537.36',
    },
    'user-agent',
  ],
  ['missing UA with perfect headers', 'GET', { ...chromeHeaders, 'user-agent': undefined }, 'user-agent'],
  [
    'curl UA',
    'GET',
    { ...chromeHeaders, 'user-agent': 'curl/8.4.0', accept: '*/*' },
    'user-agent',
  ],
]
for (const [label, method, headers, expected] of botRequests) {
  assert.equal(detectBotRequest(makeRequest(method, headers)), expected, `signal for: ${label}`)
}

// ---------------------------------------------------------------------------
// 3. Stored UA marker (no DB migration: SQL botClickWhere matches "bot")
// ---------------------------------------------------------------------------

const tagged = tagBotUserAgent(CHROME_ANDROID_UA, 'accept-language')
assert.equal(tagged, `${CHROME_ANDROID_UA} [bot:accept-language]`)
assert.equal(isBotUserAgent(tagged), true, 'tagged UA must be classified as bot by the SQL twin')
assert.equal(tagBotUserAgent(null, 'user-agent'), '[bot:user-agent]')

const humanAnalysis = analyzeClickRequest(makeRequest('GET', chromeHeaders))
assert.equal(humanAnalysis.signal, null)
assert.equal(humanAnalysis.storedUserAgent, CHROME_ANDROID_UA)

const botAnalysis = analyzeClickRequest(
  makeRequest('GET', { ...chromeHeaders, 'sec-purpose': 'prefetch' }),
)
assert.equal(botAnalysis.signal, 'prefetch')
assert.equal(botAnalysis.storedUserAgent, `${CHROME_ANDROID_UA} [bot:prefetch]`)

console.log('bot detection tests passed')

import type { MetadataRoute } from 'next'

const SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://qansvizit.com'

// Arama motorları ve yapay zekâ arama/asistan tarayıcıları açıkça davetli:
// ChatGPT (OAI-SearchBot, ChatGPT-User, GPTBot), Claude, Perplexity, Gemini
// (Google-Extended), Copilot (Bing), Apple Intelligence, Yandex.
// /k/ kart etkinleştirme sayfaları dizine alınmaz (tek kullanımlık, kişiye özel).
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-User', 'Claude-SearchBot',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot', 'Applebot-Extended',
  'Bingbot', 'YandexBot', 'DuckAssistBot', 'meta-externalagent', 'Amazonbot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/k/'] },
      { userAgent: AI_BOTS, allow: '/', disallow: ['/k/'] },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}

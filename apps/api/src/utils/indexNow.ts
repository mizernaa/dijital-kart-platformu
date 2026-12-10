// IndexNow — yayınlanan/değişen sayfaları Bing, Yandex vb. arama motorlarına
// anında bildirir (https://www.indexnow.org). Anahtar INDEXNOW_KEY ortam
// değişkeninde; public-site aynı anahtarı /indexnow-key.txt adresinde sunar.
// Bildirim yalnızca production'da ve anahtar tanımlıysa gönderilir; hata
// kullanıcı isteğini asla bozmaz.

const ENDPOINT = 'https://api.indexnow.org/indexnow'
const PROFILE_COOLDOWN_MS = 6 * 60 * 60 * 1000 // aynı profil en fazla 6 saatte bir

const lastSent = new Map<string, number>()

function config() {
  const key = process.env.INDEXNOW_KEY
  const site = process.env.PUBLIC_SITE_URL
  if (!key || !site || process.env.NODE_ENV !== 'production') return null
  return { key, site: site.replace(/\/$/, '') }
}

export async function notifyIndexNow(paths: string[]): Promise<void> {
  const cfg = config()
  if (!cfg || paths.length === 0) return
  const { host } = new URL(cfg.site)
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key: cfg.key,
        keyLocation: `${cfg.site}/indexnow-key.txt`,
        urlList: paths.map(p => `${cfg.site}${p}`),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    // 200/202 başarılı; diğerlerini yalnızca kayda geçir.
    if (res.status !== 200 && res.status !== 202) {
      console.warn(`[indexnow] ${res.status} ${paths.join(', ')}`)
    }
  } catch (err) {
    console.warn('[indexnow] gönderilemedi:', (err as Error).message)
  }
}

/** Profil sayfası değişti (yayınlandı, güncellendi ya da yayından kalktı). */
export function notifyProfile(slug: string): void {
  const now = Date.now()
  const prev = lastSent.get(slug)
  if (prev && now - prev < PROFILE_COOLDOWN_MS) return
  lastSent.set(slug, now)
  void notifyIndexNow([`/u/${encodeURIComponent(slug)}`])
}

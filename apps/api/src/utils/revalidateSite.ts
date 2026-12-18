// Herkese açık sitenin (public-site) önbelleğini hemen tazeler. Ör. admin kart fiyatını
// değiştirince ana sayfa 10 dakikalık önbelleği beklemeden yeni fiyatı gösterir.
// REVALIDATE_SECRET iki uygulamada aynı olmalı; boşsa site kendi süresinde (~10 dk) yenilenir.
const SITE_URL = process.env.PUBLIC_SITE_INTERNAL_URL || 'http://127.0.0.1:3002'

export async function revalidatePublicSite(tags: string[]): Promise<boolean> {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) return false
  try {
    const res = await fetch(`${SITE_URL}/api/revalidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': secret },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) console.warn(`[revalidate] site önbelleği tazelenemedi: HTTP ${res.status}`)
    return res.ok
  } catch (err) {
    console.warn('[revalidate] site önbelleği tazelenemedi:', (err as Error).message)
    return false
  }
}

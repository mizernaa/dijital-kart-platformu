import { timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'

import { PLANS_TAG } from '@/lib/plans'

// API, sitede görünen bir veri admin panelinde değişince (ör. kart fiyatları) bu adresi çağırır.
// Etiketli önbellek hemen geçersiz olur; sonraki ziyaret güncel veriyle üretilir.
// İstek REVALIDATE_SECRET ile gelmeli (apps/api/.env'deki ile aynı); tanımlı değilse adres kapalıdır.
const ALLOWED_TAGS = new Set([PLANS_TAG])

function secretMatches(given: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: Request) {
  if (!secretMatches(req.headers.get('x-revalidate-secret'))) {
    return Response.json({ success: false }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const tags: string[] = Array.isArray(body?.tags)
    ? body.tags.filter((t: unknown): t is string => typeof t === 'string' && ALLOWED_TAGS.has(t))
    : []
  if (tags.length === 0) {
    return Response.json({ success: false, message: 'Geçerli etiket yok.' }, { status: 400 })
  }

  // expire: 0 → eski veri bir daha sunulmaz; ilk ziyaret sayfayı yeni fiyatla baştan üretir.
  for (const tag of tags) revalidateTag(tag, { expire: 0 })
  return Response.json({ success: true, revalidated: tags })
}

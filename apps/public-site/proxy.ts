import { NextRequest, NextResponse } from 'next/server'

// Platformun kendi alan adları — bunlarda özel-alan-adı çözümlemesi yapılmaz.
// (Eskiden yalnızca qkart.io vardı; qansvizit.com'a her istek API'ye boşuna gidiyordu.)
const PLATFORM_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  'qansvizit.com',
  'www.qansvizit.com',
  'qansvizit.com.tr',
  'www.qansvizit.com.tr',
  ...(process.env.PLATFORM_HOSTS || '').split(',').map(h => h.trim()).filter(Boolean),
])

// Özel alan adı → slug çözümlemesi için küçük bellek önbelleği (null = eşleşme yok).
const TTL_MS = 60_000
const domainCache = new Map<string, { slug: string | null; at: number }>()

async function resolveSlug(host: string): Promise<string | null> {
  const hit = domainCache.get(host)
  if (hit && Date.now() - hit.at < TTL_MS) return hit.slug

  const apiUrl = process.env.API_URL || 'http://localhost:3001'
  let slug: string | null = null
  try {
    const res = await fetch(`${apiUrl}/p/domain/${encodeURIComponent(host)}`)
    if (res.ok) {
      const json = await res.json()
      slug = json?.data?.slug ?? null
    }
  } catch {
    return null // API'ye ulaşılamadıysa önbelleğe yazma, sonraki istekte tekrar dene
  }
  if (domainCache.size > 500) domainCache.clear()
  domainCache.set(host, { slug, at: Date.now() })
  return slug
}

export async function proxy(req: NextRequest) {
  const host = req.headers.get('host')?.split(':')[0]?.toLowerCase() ?? ''
  if (!host || PLATFORM_HOSTS.has(host)) return NextResponse.next()

  const slug = await resolveSlug(host)
  if (!slug) return NextResponse.next()

  const url = req.nextUrl.clone()
  url.pathname = `/u/${slug}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!_next|api|favicon\\.ico|u/).*)'],
}

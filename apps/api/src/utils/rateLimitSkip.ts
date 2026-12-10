import type { Request } from 'express'

/**
 * Sunucunun kendi iç isteği mi? (public-site sunucu tarafında profil/kart/fiyat
 * verisini 127.0.0.1 üzerinden çeker.) Bu istekler ziyaretçi IP'si taşımadığı
 * için hepsi tek bir hız-sınırı kotasını paylaşıyordu: 15 dakikada 200 profil
 * görüntülemesinden sonra profiller 404 dönüyordu.
 *
 * Taklit edilemez: dışarıdan gelen her istek Nginx üzerinden geçer ve Nginx
 * X-Forwarded-For'a gerçek IP'yi ekler; 'trust proxy' 1 ile req.ip o IP olur.
 * Yalnızca X-Forwarded-For'suz, doğrudan loopback'ten gelen istek muaftır.
 */
export function isInternalRequest(req: Request): boolean {
  if (req.headers['x-forwarded-for']) return false
  const ip = req.socket.remoteAddress || ''
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1'
}

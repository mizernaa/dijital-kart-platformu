import type { MetadataRoute } from 'next'

// Tarama serbest: sayfalardaki "noindex" etiketinin okunması için gerekli.
// (robots.txt ile engellenen sayfa, noindex görülemediği için yine de dizinde kalabilir.)
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }] }
}

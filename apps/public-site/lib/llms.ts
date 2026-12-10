import { fetchPlans } from '@/lib/plans'
import { faqsWithPlans } from '@/lib/faqs'
import { BLOG_POSTS } from '@/lib/blogPosts'
import { LEGAL_DOCS } from '@/lib/legal'
import { COMPANY } from '@/lib/company'

// /llms.txt ve /llms-full.txt — yapay zekâ asistanları ve arama motorları için
// sitenin özeti (llmstxt.org biçimi). Fiyatlar admin panelinden güncel çekilir.
// full=true: blog yazılarının tam metni de eklenir.

const SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://qansvizit.com'

export async function buildLlms(full = false): Promise<string> {
  const plans = await fetchPlans()
  const faqs = faqsWithPlans(plans)

  const planLines = plans.map(p => {
    const price = p.price != null ? `${p.price} TL (${p.period || 'tek seferlik'}, KDV dahil)` : (p.priceLabel || 'Teklif')
    return `- **${p.displayName}** — ${price}. ${p.tagline} İçerik: ${p.features.join(', ')}.`
  })

  const body = `# Q-Kart

> Q-Kart, NFC çipli ve QR kodlu akıllı kartvizittir. Kart bir telefona dokundurulduğunda ya da QR kodu okutulduğunda sahibinin dijital profili açılır; iletişim bilgileri, sosyal medya hesapları, web sitesi ve özgeçmiş tek ekranda görünür ve tek dokunuşla rehbere kaydedilir. Uygulama gerektirmez. Türkiye'de ${COMPANY.title} tarafından sunulur; site: ${COMPANY.site}.

## Temel bilgiler

- Ürün: NFC + QR kodlu fiziksel kartvizit ve karta bağlı, panelden yönetilen dijital profil
- Uyumluluk: iPhone XR ve sonrası ile NFC'li Android telefonlar; NFC olmayan telefonlarda QR kod
- Ücret: kart için tek seferlik; dijital profil karta dahil, aylık abonelik yok
- Profil iki görünümde kullanılabilir: iş (kartvizit) ve sosyal
- Bilgiler kart yeniden basılmadan, istenildiği an panelden güncellenir
- Kargo: Türkiye geneli ücretsiz, 1-3 iş günü içinde kargoya verilir
- İade: teslimden itibaren 14 gün cayma hakkı (kişiye özel baskılı kartlar dahil)
- Garanti: 2 yıl
- Kurumsal: toplu kart üretimi, ekip yönetimi; kartlar boş gönderilip ilk okutmada kişiye özel profile dönüşebilir
- Gizlilik: ziyaretçi IP adresleri saklanmaz, geri döndürülemez biçimde özetlenir (KVKK)

## Kart modelleri ve fiyatlar

${planLines.join('\n') || '- Güncel fiyatlar: ' + SITE + '/#fiyat'}

## Sık sorulan sorular

${faqs.map(f => `### ${f.q}\n${f.a}`).join('\n\n')}

## Sayfalar

- [Ana sayfa](${SITE}/): ürün, nasıl çalışır, fiyatlar, sipariş
- [Fiyatlar](${SITE}/#fiyat)
- [Sipariş](${SITE}/#siparis)
- [Blog](${SITE}/blog)

## Rehberler

${BLOG_POSTS.map(p => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`).join('\n')}

## Yasal

${LEGAL_DOCS.map(d => `- [${d.title}](${SITE}/${d.slug})`).join('\n')}

## İletişim

- WhatsApp ve telefon: ${COMPANY.phone}
- E-posta: ${COMPANY.email}
${COMPANY.socials.map(s => `- ${s.name}: ${s.url}`).join('\n')}
- Adres: ${COMPANY.address}
`


  if (!full) return body

  const articles = BLOG_POSTS.map(p => [
    `## ${p.title}`,
    `Kaynak: ${SITE}/blog/${p.slug}`,
    p.description,
    ...p.sections.map(s => [`### ${s.h}`, ...s.p].join('\n\n')),
  ].join('\n\n'))
  return `${body}\n# Rehberlerin tam metni\n\n${articles.join('\n\n---\n\n')}\n`
}

export function textResponse(body: string) {
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

import { jsonLdHtml } from '@/lib/jsonLd'
import { fetchPlans, type Plan } from '@/lib/plans'

// Yalnızca ana sayfanın <head>'ine basılan ürün verisi (Search Console ürün kayıtları).
// Teslimat ve iade koşulları /iade sayfasıyla aynı olmalı.
const SITE = 'https://qansvizit.com'

const SHIPPING = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'TRY' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'TR' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
  },
}

const RETURNS = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'TR',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
}

// Ürünler ve fiyatlar admin panelindeki paketlerden gelir (ekrandaki fiyat listesiyle aynı veri);
// Google'ın gördüğü fiyat sayfadakiyle hep aynı kalır. @id'ler Search Console kayıtları için sabit.
const PRODUCT_META: Record<string, { id: string; image: string }> = {
  klasik: { id: 'pvc-kart', image: 'plan-klasik.webp' },
  metal: { id: 'metal-kart', image: 'plan-metal.webp' },
  ahsap: { id: 'ahsap-kart', image: 'plan-ahsap.webp' },
  anahtarlik: { id: 'logolu-anahtarlik', image: 'plan-anahtarlik-sahne.webp' },
}

function productJsonLd(plans: Plan[]) {
  // Fiyatı olmayan (teklif usulü) paketler ürün kaydı olarak basılmaz.
  const products = plans.filter(p => p.price != null)
  if (products.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@graph': products.map(p => {
      const meta = PRODUCT_META[p.slug] ?? { id: `urun-${p.slug}`, image: 'plan-klasik.webp' }
      return {
        '@type': 'Product',
        '@id': `${SITE}/#${meta.id}`,
        name: p.displayName,
        description: p.tagline,
        image: `${SITE}/assets/v2/${meta.image}`,
        brand: { '@type': 'Brand', name: 'Q-Kart' },
        offers: {
          '@type': 'Offer',
          url: `${SITE}/#siparis`,
          price: (p.price as number).toFixed(2),
          priceCurrency: 'TRY',
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          shippingDetails: SHIPPING,
          hasMerchantReturnPolicy: RETURNS,
        },
      }
    }),
  }
}

export default async function HomeHead() {
  // Ana sayfayla aynı istek: Next tek fetch yapar, admin fiyatı değişince ikisi birlikte tazelenir.
  const data = productJsonLd(await fetchPlans())
  if (!data) return null
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(data)} />
}

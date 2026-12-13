import { jsonLdHtml } from '@/lib/jsonLd'

// Yalnızca ana sayfanın <head>'ine basılan ürün verisi (Search Console ürün kayıtları).
// Fiyatlar sabittir: admin panelinde fiyat değişirse buradan da güncellenmelidir.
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

const PRODUCTS = [
  { id: 'pvc-kart', name: 'PVC Kart', description: 'Bireysel kullanım için zarif PVC NFC kart.', image: 'plan-klasik.webp', price: '599.00' },
  { id: 'metal-kart', name: 'Metal Kart', description: 'Lazer kazıma premium metal NFC kart.', image: 'plan-metal.webp', price: '1499.00' },
  { id: 'ahsap-kart', name: 'Ahşap Kart', description: 'Doğal ahşap gövde, lazer kazıma NFC kart.', image: 'plan-ahsap.webp', price: '999.00' },
  { id: 'logolu-anahtarlik', name: 'Logolu Anahtarlık', description: 'Logonu taşıyan NFC anahtarlık.', image: 'plan-anahtarlik-sahne.webp', price: '399.00' },
]

const PRODUCT_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': PRODUCTS.map(p => ({
    '@type': 'Product',
    '@id': `${SITE}/#${p.id}`,
    name: p.name,
    description: p.description,
    image: `${SITE}/assets/v2/${p.image}`,
    brand: { '@type': 'Brand', name: 'Q-Kart' },
    offers: {
      '@type': 'Offer',
      url: `${SITE}/#siparis`,
      price: p.price,
      priceCurrency: 'TRY',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      shippingDetails: SHIPPING,
      hasMerchantReturnPolicy: RETURNS,
    },
  })),
}

export default function HomeHead() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(PRODUCT_JSON_LD)} />
}

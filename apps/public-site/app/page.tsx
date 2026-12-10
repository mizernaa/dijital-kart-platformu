import Navbar from '@/components/landing/Navbar'
import Hero from '@/components/landing/Hero'
import HowItWorks from '@/components/landing/HowItWorks'
import VideoShowcase from '@/components/landing/VideoShowcase'
import Features from '@/components/landing/Features'
import TwoFaces from '@/components/landing/TwoFaces'
import Faq from '@/components/landing/Faq'
import Pricing from '@/components/landing/Pricing'
import OrderForm from '@/components/landing/OrderForm'
import Footer from '@/components/landing/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import AppSoon from '@/components/landing/AppSoon'
import { COMPANY } from '@/lib/company'
import { faqsWithPlans } from '@/lib/faqs'
import { fetchPlans, type Plan } from '@/lib/plans'
import { jsonLdHtml } from '@/lib/jsonLd'

const SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://qansvizit.com'
const PLAN_IMG: Record<string, string> = { klasik: 'v2/plan-klasik.webp', metal: 'v2/plan-metal.webp', kurumsal: 'v2/plan-kurumsal.webp' }

// Teslimat ve iade koşulları /iade sayfasıyla aynı olmalı.
const SHIPPING = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'TRY' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'TR' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
  },
}
const RETURNS = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'TR',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  returnMethod: 'https://schema.org/ReturnByMail',
  merchantReturnLink: `${SITE}/iade`,
}

// Google ve yapay zekâ aramaları için yapılandırılmış veri:
// kuruluş, site, her kart modeli (fiyat + kargo + iade) ve SSS.
function jsonLd(plans: Plan[]) {
  const faqs = faqsWithPlans(plans)
  const products = plans.filter(p => p.price != null).map(p => ({
    '@type': 'Product',
    '@id': `${SITE}/#urun-${p.slug}`,
    name: `Q-Kart ${p.displayName} NFC Dijital Kartvizit`,
    description: `${p.tagline} ${p.features.join(', ')}.`,
    image: `${SITE}/assets/${PLAN_IMG[p.slug] || 'og-image.jpg'}`,
    brand: { '@type': 'Brand', name: 'Q-Kart' },
    category: 'NFC kartvizit',
    offers: {
      '@type': 'Offer',
      url: `${SITE}/#fiyat`,
      price: p.price,
      priceCurrency: 'TRY',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${SITE}/#org` },
      shippingDetails: SHIPPING,
      hasMerchantReturnPolicy: RETURNS,
    },
  }))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}/#org`,
        name: 'Q-Kart',
        alternateName: ['qansvizit', 'Q-Kart dijital kartvizit'],
        url: SITE,
        logo: `${SITE}/assets/logo-512.png`,
        image: `${SITE}/assets/og-image.jpg`,
        description: 'Q-Kart, NFC çipli ve QR kodlu akıllı kartvizit ile panelden yönetilen dijital profil sunan Türk markasıdır. Kart telefona dokundurulduğunda iletişim bilgileri, sosyal medya ve özgeçmiş tek ekranda açılır.',
        legalName: COMPANY.title,
        email: COMPANY.email,
        telephone: COMPANY.phone.replace(/\s/g, ''),
        vatID: COMPANY.taxNo,
        address: { '@type': 'PostalAddress', streetAddress: 'Kavacık Mah. FSM Cad. Otağcı Sok. No:1', addressLocality: 'Beykoz', addressRegion: 'İstanbul', addressCountry: 'TR' },
        areaServed: { '@type': 'Country', name: 'Türkiye' },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: COMPANY.phone.replace(/\s/g, ''), email: COMPANY.email, availableLanguage: 'Turkish' },
        hasMerchantReturnPolicy: RETURNS,
        sameAs: COMPANY.socials.map(s => s.url),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: SITE,
        name: 'Q-Kart',
        inLanguage: 'tr-TR',
        publisher: { '@id': `${SITE}/#org` },
      },
      ...products,
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }
}

export default async function LandingPage() {
  const plans = await fetchPlans()
  return (
    <div className="qx-landing">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd(plans))} />
      <Navbar />
      <main id="top">
        <Hero />
        <HowItWorks />
        <Features />
        <TwoFaces />
        <VideoShowcase />
        <Pricing initialPlans={plans} />
        <AppSoon />
        <Faq items={faqsWithPlans(plans)} />
        <OrderForm />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

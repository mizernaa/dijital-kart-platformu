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

// İade koşulları /iade sayfasıyla aynı olmalı.
const RETURNS = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'TR',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  returnMethod: 'https://schema.org/ReturnByMail',
  merchantReturnLink: `${SITE}/iade`,
}

// Google ve yapay zekâ aramaları için yapılandırılmış veri:
// kuruluş, site ve SSS. Ürün kayıtları app/@head/page.tsx içinde, <head>'e basılır.
function jsonLd(plans: Plan[]) {
  const faqs = faqsWithPlans(plans)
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
        <OrderForm plans={plans} />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

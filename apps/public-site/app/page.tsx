'use client'
import Navbar from '@/components/landing/Navbar'
import Hero from '@/components/landing/Hero'
import HowItWorks from '@/components/landing/HowItWorks'
import VideoShowcase from '@/components/landing/VideoShowcase'
import Features from '@/components/landing/Features'
import TwoFaces from '@/components/landing/TwoFaces'
import Faq, { FAQS } from '@/components/landing/Faq'
import Pricing from '@/components/landing/Pricing'
import OrderForm from '@/components/landing/OrderForm'
import Footer from '@/components/landing/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import AppSoon from '@/components/landing/AppSoon'
import { COMPANY } from '@/lib/company'

const SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://qansvizit.com'

// Google zengin sonuçları için yapılandırılmış veri (Organization + WebSite + Ürün + SSS)
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#org`,
      name: 'Q-Kart',
      alternateName: 'qansvizit',
      url: SITE,
      logo: `${SITE}/assets/og-image.jpg`,
      description: "NFC'li akıllı dijital kartvizit — tek dokunuşla kartvizitini, sosyal medyanı ve CV'ni paylaş.",
      legalName: COMPANY.title,
      email: COMPANY.email,
      telephone: COMPANY.phone.replace(/\s/g, ''),
      address: { '@type': 'PostalAddress', streetAddress: 'Kavacık Mah. FSM Cad. Otağcı Sok. No:1', addressLocality: 'Beykoz', addressRegion: 'İstanbul', addressCountry: 'TR' },
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: COMPANY.phone.replace(/\s/g, ''), email: COMPANY.email, availableLanguage: 'Turkish' },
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
      '@type': 'Product',
      name: 'Q-Kart NFC Dijital Kartvizit',
      description: 'NFC ve QR kodlu akıllı kartvizit kartı. Tek seferlik ücret, ömür boyu dijital profil, sınırsız güncelleme.',
      brand: { '@id': `${SITE}/#org` },
      image: `${SITE}/assets/og-image.jpg`,
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
}

export default function LandingPage() {
  return (
    <div className="qx-landing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <Navbar />
      <main id="top">
        <Hero />
        <HowItWorks />
        <Features />
        <TwoFaces />
        <VideoShowcase />
        <Pricing />
        <AppSoon />
        <Faq />
        <OrderForm />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

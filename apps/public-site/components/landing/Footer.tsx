'use client'
import { COMPANY, telHref, whatsappHref } from '@/lib/company'

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000'

// Yalnızca gerçekten çalışan bağlantılar (eskiden "#"e giden ölü linkler vardı).
const LINKS = {
  Ürün: [
    { label: 'Nasıl çalışır', href: '/#nasil' },
    { label: 'Özellikler', href: '/#ozellikler' },
    { label: 'Fiyatlar', href: '/#fiyat' },
    { label: 'Sipariş ver', href: '/#siparis' },
  ],
  Kaynaklar: [
    { label: 'Blog', href: '/blog' },
    { label: 'Sık sorulanlar', href: '/#sss' },
    { label: 'Panele giriş', href: `${DASHBOARD_URL}/login` },
  ],
  // lib/legal.ts'teki sayfalar (tam metni istemci paketine almamak için elle listelenir)
  Yasal: [
    { label: 'KVKK ve gizlilik', href: '/kvkk' },
    { label: 'Kullanım koşulları', href: '/kullanim-kosullari' },
    { label: 'İade ve cayma hakkı', href: '/iade' },
    { label: 'Mesafeli satış sözleşmesi', href: '/mesafeli-satis' },
    { label: 'Ön bilgilendirme formu', href: '/on-bilgilendirme' },
  ],
}

export default function Footer() {
  return (
    <footer className="qx-foot">
      <div className="qx-wrap qx-foot-grid">
        <div className="qx-foot-brand">
          <a href="/">Q-Kart</a>
          <p>Tek dokunuşla paylaşılan dijital kartvizit. Türkiye’de tasarlandı.</p>
        </div>
        {Object.entries(LINKS).map(([heading, links]) => (
          <nav className="qx-foot-col" key={heading} aria-label={heading}>
            <h4>{heading}</h4>
            {links.map(l => (
              <a
                key={l.label}
                href={l.href}
                onClick={l.href.startsWith('/#') ? e => {
                  // Ana sayfadaysak yumuşak kaydır, değilsek (blog) normal git
                  const el = document.querySelector(l.href.slice(1))
                  if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }) }
                } : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>
        ))}
        <div className="qx-foot-col qx-foot-contact">
          <h4>İletişim</h4>
          <a href={whatsappHref()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={telHref(COMPANY.phone)}>{COMPANY.phone}</a>
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          {COMPANY.socials.map(s => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer me">{s.name}</a>
          ))}
          <address>{COMPANY.address}</address>
        </div>
      </div>
      <div className="qx-wrap qx-foot-bot">
        © {new Date().getFullYear()} Q-Kart, bir {COMPANY.title} markasıdır.
      </div>
    </footer>
  )
}

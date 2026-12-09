'use client'

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000'

// Yalnızca gerçekten çalışan bağlantılar. Eskiden "#"e giden sosyal medya ikonları
// ve var olmayan Hakkımızda / İletişim / KVKK sayfa linkleri vardı; kaldırıldı.
const LINKS = {
  Ürün: [
    { label: 'Nasıl çalışır', href: '#nasil' },
    { label: 'Özellikler', href: '#ozellikler' },
    { label: 'Fiyatlar', href: '#fiyat' },
    { label: 'Sipariş ver', href: '#siparis' },
  ],
  Kaynaklar: [
    { label: 'Blog', href: '/blog' },
    { label: 'Sık sorulanlar', href: '#sss' },
    { label: 'Panele giriş', href: `${DASHBOARD_URL}/login` },
  ],
}

export default function Footer() {
  return (
    <footer className="qx-foot">
      <div className="qx-wrap qx-foot-grid">
        <div className="qx-foot-brand">
          <a href="#top" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Q-Kart</a>
          <p>Tek dokunuşla paylaşılan dijital kartvizit. Türkiye’de tasarlandı.</p>
        </div>
        {Object.entries(LINKS).map(([heading, links]) => (
          <nav className="qx-foot-col" key={heading} aria-label={heading}>
            <h4>{heading}</h4>
            {links.map(l => (
              <a
                key={l.label}
                href={l.href}
                onClick={l.href.startsWith('#') ? e => { e.preventDefault(); document.querySelector(l.href)?.scrollIntoView({ behavior: 'smooth' }) } : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>
        ))}
      </div>
      <div className="qx-wrap qx-foot-bot">© {new Date().getFullYear()} Q-Kart</div>
    </footer>
  )
}

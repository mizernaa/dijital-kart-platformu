'use client'

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000'

// Yalnızca gerçekten çalışan bağlantılar. Eskiden "#"e giden sosyal medya ikonları
// ve var olmayan Hakkımızda / İletişim / KVKK sayfa linkleri vardı; kaldırıldı.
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
      </div>
      <div className="qx-wrap qx-foot-bot">© {new Date().getFullYear()} Q-Kart</div>
    </footer>
  )
}

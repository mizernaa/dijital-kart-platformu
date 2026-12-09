import Link from 'next/link'

// Blog sayfalarının sade üst çubuğu: marka + sipariş. Ana sayfanın kaydırma
// menüsü buraya taşınmaz; bölüm bağlantıları alt bilgide.
export default function BlogBar() {
  return (
    <header className="qx-blogbar">
      <div className="qx-wrap qx-blogbar-in">
        <Link href="/" className="qx-blogbar-brand">Q-Kart</Link>
        <nav aria-label="Blog">
          <Link href="/blog">Tüm yazılar</Link>
          <Link href="/#siparis" className="qx-btn qx-btn-solid">Kartını sipariş et</Link>
        </nav>
      </div>
    </header>
  )
}

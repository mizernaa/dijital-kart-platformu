/**
 * "Mobil uygulama yakında" bölümü. Telefondaki ekran, apps/mobile'daki gerçek
 * ana sayfanın (DashboardScreen) birebir sadeleştirilmiş kopyasıdır — uydurma
 * bir arayüz değil. Mağaza butonları henüz yayında olmadığı için link değil.
 */
function StoreBadge({ store }: { store: 'apple' | 'google' }) {
  return (
    <span className="qx-store" aria-disabled="true">
      {store === 'apple' ? (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.73-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.18-1.54 2.67-.39 6.63 1.11 8.8.73 1.06 1.61 2.25 2.75 2.21 1.1-.04 1.52-.71 2.86-.71 1.33 0 1.71.71 2.88.69 1.19-.02 1.94-1.08 2.67-2.15.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.32-.89-2.34-3.54zM14.17 6.13c.61-.74 1.02-1.76.91-2.78-.88.04-1.94.59-2.57 1.32-.56.65-1.06 1.69-.93 2.69.98.08 1.98-.5 2.59-1.23z"/></svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.6 2.3c-.25.26-.4.66-.4 1.18v17.04c0 .52.15.92.4 1.18l.06.06 9.54-9.54v-.22L3.66 2.24l-.06.06zM16.38 15.4l-3.18-3.18v-.22l3.18-3.18.07.04 3.77 2.14c1.08.61 1.08 1.61 0 2.22l-3.77 2.14-.07.04zM16.45 15.36L13.2 12.1 3.6 21.7c.36.38.94.42 1.6.05l11.25-6.39M16.45 8.84L5.2 2.45c-.66-.37-1.24-.33-1.6.05l9.6 9.6 3.25-3.26z"/></svg>
      )}
      <span className="qx-store-txt">
        <small>Yakında</small>
        {store === 'apple' ? 'App Store' : 'Google Play'}
      </span>
    </span>
  )
}

export default function AppSoon() {
  return (
    <section className="qx-app" id="uygulama">
      <div className="qx-wrap qx-app-grid">
        <div className="qx-app-copy">
          <h2 className="qx-h2">Kartın cebinde,<br />panelin telefonunda.</h2>
          <p className="qx-app-text">
            Q-Kart mobil uygulaması yakında iOS ve Android&apos;de. Profilini düzenle, kaç kişinin
            kartına baktığını gör, QR kodunu göster ve biri sana &quot;Bana Yaz&quot; formundan
            ulaştığında anında bildirim al.
          </p>
          <ul className="qx-app-list">
            <li>Profilini telefondan güncelle</li>
            <li>Görüntülenme ve kayıt istatistikleri</li>
            <li>Yeni mesajda anlık bildirim</li>
          </ul>
          <div className="qx-stores">
            <StoreBadge store="apple" />
            <StoreBadge store="google" />
          </div>
          <p className="qx-app-note">Uygulama yayınlanana kadar her şeyi panelden yönetebilirsin.</p>
        </div>

        <div className="qx-app-device" aria-hidden="true">
          <div className="qx-app-phone">
            <div className="qx-app-screen">
              <div className="qx-app-hello">Merhaba, deniz 👋</div>
              <div className="qx-app-card">
                <div className="qx-app-av">DA</div>
                <div>
                  <div className="qx-app-name">Deniz Aydın</div>
                  <div className="qx-app-role">Kurucu, Atlas Studio</div>
                  <div className="qx-app-live"><i /> Yayında</div>
                </div>
              </div>
              <div className="qx-app-share">Profili paylaş</div>
              <div className="qx-app-label">Son 30 gün</div>
              <div className="qx-app-stats">
                <div><b>128</b><span>Görüntülenme</span></div>
                <div><b>74</b><span>Tekil ziyaretçi</span></div>
                <div><b>31</b><span>Rehbere kayıt</span></div>
                <div><b>6</b><span>Mesaj</span></div>
              </div>
              <div className="qx-app-tabs"><span className="on">Ana sayfa</span><span>İstatistik</span><span>QR</span><span>Profil</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

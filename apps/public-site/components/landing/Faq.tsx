'use client'
import { useState } from 'react'

// Not: kargo süresi, ücretsiz kargo ve iade koşulları işletmenin taahhütleridir;
// gerçek politikayla birebir uyuşmalıdır (tüketici mevzuatı açısından bağlayıcıdır).
export const FAQS = [
  { q: 'NFC kart nasıl çalışıyor?', a: 'Kartını karşındakinin telefonuna yaklaştırman yeterli; dijital profilin anında ekranında açılır. Uygulama indirmek gerekmez. NFC desteklemeyen telefonlar için kartın üzerindeki QR kod da aynı işi görür.' },
  { q: 'Hangi telefonlarla uyumlu?', a: 'NFC’si olan güncel iPhone ve Android telefonların hepsiyle. NFC’si olmayan ya da kapalı olan telefonlarda kartın üstündeki QR kodu kamerayla okutmak yeterli.' },
  { q: 'Bilgilerimi sonradan değiştirebilir miyim?', a: 'Evet, istediğin kadar. Panelden bilgilerini, tasarımını, hatta iş ve sosyal görünüm arasında geçişi istediğin an değiştirirsin; kartı yeniden bastırmana gerek kalmaz.' },
  { q: 'Kargo ne kadar sürer?', a: 'Siparişler 1-3 iş günü içinde üretilir ve Türkiye’nin her yerine ücretsiz kargoyla gönderilir. Kargo takip numaranı panelden izleyebilirsin.' },
  { q: 'Aylık ücret ya da abonelik var mı?', a: 'Hayır. Kart ücreti tek seferliktir; dijital profilin kartla birlikte gelir. İleri düzey özellikler için isteğe bağlı paketler mevcuttur.' },
  { q: 'İade edebilir miyim?', a: 'Evet. Kartını teslim aldıktan sonra 14 gün içinde gerekçe göstermeden iade edebilirsin; üzerine ismin basılmış kişiye özel kartlar da buna dahil. İade kargosu bizden, ücretin tamamı 14 gün içinde iade edilir.' },
  { q: 'Verilerim güvende mi?', a: 'Ziyaretçi istatistiklerinde IP adresleri KVKK uyumlu şekilde, geri döndürülemez biçimde anonimleştirilir. Profilinde hangi bilgilerin görüneceğine tamamen sen karar verirsin.' },
]

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="qx-sec qx-light" id="sss">
      <div className="qx-wrap qx-faq">
        <header>
          <h2 className="qx-h2">Sık<br />sorulanlar.</h2>
          <p className="qx-intro">Kart, profil ve sipariş hakkında en çok merak edilenler.</p>
        </header>
        <div className="qx-faq-list">
          {FAQS.map((f, i) => {
            const isOpen = open === i
            return (
              <div className={`qx-faq-item${isOpen ? ' open' : ''}`} key={f.q}>
                <button
                  className="qx-faq-q"
                  aria-expanded={isOpen}
                  aria-controls={`sss-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>{f.q}</span>
                  <i aria-hidden="true" />
                </button>
                <div className="qx-faq-a" id={`sss-${i}`} role="region" hidden={!isOpen}>
                  <p>{f.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

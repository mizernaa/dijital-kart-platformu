import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { fetchCard } from '@/lib/api'
import { LazyVideo } from '@/components/landing/LazyVideo'
import Footer from '@/components/landing/Footer'

// Ön tanımlı kartların NFC/QR adresi: /k/<kod>
// Kart bir hesaba bağlıysa doğrudan profile gider; değilse sahibine etkinleştirme sunar.
// Kartı okutan çoğu zaman Q-Kart'ı ilk kez görüyor: üstte yapılacak iş, altında kısa bir tanıtım.
const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  title: 'Kartını etkinleştir',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ source?: string }> }

const FACTS = [
  {
    title: 'Uygulama gerekmez',
    desc: 'iPhone ve Android telefonların kendi NFC okuyucusu yeter. NFC’si kapalı telefonlar kartın üstündeki QR kodu okutur.',
  },
  {
    title: 'Bilgin değişir, kart aynı kalır',
    desc: 'Numaran, ünvanın ya da şirketin değişince panelden güncellersin. Kartı yeniden bastırmazsın.',
  },
  {
    title: 'Her şey tek sayfada',
    desc: 'Telefon, WhatsApp, e-posta, web sitesi, sosyal hesaplar ve istersen özgeçmişin.',
  },
  {
    title: 'Kaç kişinin baktığını görürsün',
    desc: 'Profilinin kaç kez açıldığını ve hangi bağlantılara tıklandığını panelden izlersin.',
  },
]

const STEPS = [
  { title: 'Hesabını aç', desc: 'E-postanla ya da Google hesabınla kaydol. Kart, açtığın hesaba kendiliğinden bağlanır.' },
  { title: 'Profilini doldur', desc: 'Adını, numaranı ve sosyal hesaplarını ekle; tasarımı ve renkleri seç.' },
  { title: 'Kartını kullan', desc: 'Bundan sonra kartı kime okutursan senin profilin açılır.' },
]

function ChevronDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Kartı okutan herkese kısa tanıtım: ne olduğu, nasıl çalıştığı. */
function AboutQKart({ ownerCta }: { ownerCta: boolean }) {
  return (
    <section className="qx-sec qx-light qx-about" id="nedir" aria-labelledby="nedir-baslik">
      <div className="qx-wrap qx-about-grid">
        <header className="qx-about-head">
          <h2 className="qx-h2" id="nedir-baslik">Q-Kart nedir?</h2>
          <p className="qx-intro">
            Az önce bir kartı telefonuna okuttun ve bu sayfa açıldı. Q-Kart böyle çalışır: içinde NFC çipi, üstünde QR
            kodu olan bir kartvizit. Sahibine bağlandığında aynı dokunuş onun dijital kartvizitini açar: numarası,
            e-postası ve sosyal hesapları tek ekranda görünür, rehbere kaydetmek tek dokunuş sürer.
          </p>
        </header>

        <figure className="qx-about-media">
          <div className="qx-about-frame">
            <LazyVideo className="qx-media" src="/assets/v2/adim-dokun.mp4" poster="/assets/v2/adim-dokun.webp" />
          </div>
          <figcaption>Kartı telefonun arkasına yaklaştırmak yeterli.</figcaption>
        </figure>

        <div className="qx-about-body">
          <dl className="qx-about-rows">
            {FACTS.map(f => (
              <div key={f.title}>
                <dt>{f.title}</dt>
                <dd>{f.desc}</dd>
              </div>
            ))}
          </dl>
          <div className="qx-about-links">
            {ownerCta ? null : <a href="/#fiyat" className="qx-btn qx-btn-solid">Kendi kartını edin</a>}
            <a href="/" className="qx-btn qx-btn-line">Q-Kart’ı yakından tanı</a>
          </div>
        </div>
      </div>
    </section>
  )
}

function MoreLink() {
  return (
    <a href="#nedir" className="qx-claim-more">
      Q-Kart nedir?
      <ChevronDown />
    </a>
  )
}

export default async function CardPage({ params, searchParams }: Props) {
  const { code } = await params
  const { source } = await searchParams
  const card = await fetchCard(code)
  if (!card) notFound()

  if (card.status === 'ACTIVE' && card.isPublished) {
    // QR ile basılan adreslerde ?source=qr korunur; NFC dokunuşu varsayılan
    redirect(`/u/${card.slug}?source=${source === 'qr' ? 'qr' : 'nfc'}`)
  }

  // Hesaba bağlı ama profil henüz yayında değil (ör. yönetici önceden açtı):
  // 404 yerine sahibine yol gösteren bir sayfa. Okutan çoğu zaman kart sahibi değil, karşısındaki kişi.
  if (card.status === 'ACTIVE') {
    return (
      <div className="qx-landing qx-blog">
        <main>
          <section className="qx-sec qx-dark qx-claim">
            <div className="qx-wrap qx-claim-in">
              <a href="/" className="qx-claim-brand">Q-Kart</a>
              <h1 className="qx-h2">Bu profil hazırlanıyor.</h1>
              <p className="qx-intro">
                Kart bir hesaba bağlı ama profil henüz yayınlanmadı. Kartın sahibiysen panele giriş yap, bilgilerini doldur ve
                profilini yayınla; bundan sonra kart doğrudan profilini açar.
              </p>
              <div className="qx-claim-actions">
                <a href={`${DASHBOARD_URL}/login`} className="qx-btn qx-btn-brass">Panele giriş yap</a>
              </div>
              <MoreLink />
            </div>
          </section>
          <AboutQKart ownerCta={false} />
        </main>
        <Footer />
      </div>
    )
  }

  const disabled = card.status === 'DISABLED'
  const cardCode = card.status === 'UNASSIGNED' ? card.code : ''

  if (disabled) {
    return (
      <div className="qx-landing qx-blog">
        <main>
          <section className="qx-sec qx-dark qx-claim">
            <div className="qx-wrap qx-claim-in">
              <a href="/" className="qx-claim-brand">Q-Kart</a>
              <h1 className="qx-h2">Bu kart artık kullanılmıyor.</h1>
              <p className="qx-intro">
                Kart sahibi tarafından ya da kayıp bildirimi üzerine iptal edilmiş. Kartın sahibiysen yeni kart için bizimle
                iletişime geç.
              </p>
              <MoreLink />
            </div>
          </section>
          <AboutQKart ownerCta={false} />
        </main>
        <Footer />
      </div>
    )
  }

  const registerHref = `${DASHBOARD_URL}/register?card=${cardCode}`
  const loginHref = `${DASHBOARD_URL}/login?card=${cardCode}`

  return (
    <div className="qx-landing qx-blog">
      <main>
        <section className="qx-sec qx-dark qx-claim">
          <div className="qx-wrap qx-claim-in">
            <a href="/" className="qx-claim-brand">Q-Kart</a>
            <h1 className="qx-h2">Kartın hazır.<br />Şimdi senin yap.</h1>
            <p className="qx-intro">
              Bu kart henüz bir profile bağlı değil. Bir dakikada hesabını kur; bundan sonra kartı kime okutursan senin
              profilin açılır.
            </p>
            <div className="qx-claim-actions">
              <a href={registerHref} className="qx-btn qx-btn-brass">Kartını etkinleştir</a>
              <a href={loginHref} className="qx-btn qx-btn-line">Zaten hesabım var</a>
            </div>
            <p className="qx-claim-code">Kart kodu: <b>{cardCode}</b></p>
            <MoreLink />
          </div>
        </section>

        <AboutQKart ownerCta />

        <section className="qx-sec qx-dark qx-activate" aria-labelledby="adimlar-baslik">
          <div className="qx-wrap">
            <h2 className="qx-h2" id="adimlar-baslik">Üç adımda kartın senin.</h2>
            <ol className="qx-steps qx-steps-compact">
              {STEPS.map((s, i) => (
                <li key={s.title} className="qx-step">
                  <span className="qx-step-no" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ol>
            <div className="qx-claim-actions">
              <a href={registerHref} className="qx-btn qx-btn-brass">Kartını etkinleştir</a>
              <a href={loginHref} className="qx-btn qx-btn-line">Zaten hesabım var</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

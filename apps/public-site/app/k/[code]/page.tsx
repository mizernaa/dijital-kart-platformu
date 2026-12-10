import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { fetchCard } from '@/lib/api'

// Ön tanımlı kartların NFC/QR adresi: /k/<kod>
// Kart bir hesaba bağlıysa doğrudan profile gider; değilse sahibine etkinleştirme sunar.
const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  title: 'Kartını etkinleştir',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ source?: string }> }

export default async function CardPage({ params, searchParams }: Props) {
  const { code } = await params
  const { source } = await searchParams
  const card = await fetchCard(code)
  if (!card) notFound()

  if (card.status === 'ACTIVE') {
    // QR ile basılan adreslerde ?source=qr korunur; NFC dokunuşu varsayılan
    redirect(`/u/${card.slug}?source=${source === 'qr' ? 'qr' : 'nfc'}`)
  }

  const disabled = card.status === 'DISABLED'
  const cardCode = card.status === 'UNASSIGNED' ? card.code : ''

  return (
    <div className="qx-landing qx-blog">
      <main className="qx-sec qx-dark qx-claim">
        <div className="qx-wrap qx-claim-in">
          <a href="/" className="qx-claim-brand">Q-Kart</a>
          {disabled ? (
            <>
              <h1 className="qx-h2">Bu kart artık kullanılmıyor.</h1>
              <p className="qx-intro">
                Kart sahibi tarafından ya da kayıp bildirimi üzerine iptal edilmiş. Kartın sahibiysen yeni kart için bizimle iletişime geç.
              </p>
              <div className="qx-claim-actions">
                <a href="/" className="qx-btn qx-btn-light">Q-Kart’ı tanı</a>
              </div>
            </>
          ) : (
            <>
              <h1 className="qx-h2">Kartın hazır.<br />Şimdi senin yap.</h1>
              <p className="qx-intro">
                Bu kart henüz bir profile bağlı değil. Bir dakikada hesabını kur; bundan sonra kartı kime dokundurursan
                senin profilin açılır.
              </p>
              <div className="qx-claim-actions">
                <a href={`${DASHBOARD_URL}/register?card=${cardCode}`} className="qx-btn qx-btn-brass">Kartını etkinleştir</a>
                <a href={`${DASHBOARD_URL}/login?card=${cardCode}`} className="qx-btn qx-btn-line">Zaten hesabım var</a>
              </div>
              <p className="qx-claim-code">Kart kodu: <b>{cardCode}</b></p>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

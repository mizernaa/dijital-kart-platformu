'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

/**
 * Hero: ürünün en karakteristik anı — kart telefona dokunur, kişi rehbere kaydolur.
 * Sayfa açılınca tek bir sahne oynar (idle → tap → saved); "Tekrar dokundur" ya da
 * karta tıklamak sahneyi yeniden başlatır. Hareket azaltma tercihi varsa doğrudan
 * son durum (kaydedildi) gösterilir.
 */
type Phase = 'idle' | 'tap' | 'saved'

const scrollToId = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  const el = document.querySelector(id)
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' })
}

function NfcGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="qx-nfc">
      <path d="M7 7.5a6.5 6.5 0 0 1 0 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10.5 5a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 2.8a13.2 13.2 0 0 1 0 18.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function Hero() {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('idle')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const cardRef = useRef<HTMLButtonElement>(null)

  const play = useCallback(() => {
    timers.current.forEach(clearTimeout)
    if (reduce) { setPhase('saved'); return }
    setPhase('idle')
    timers.current = [
      setTimeout(() => setPhase('tap'), 350),
      setTimeout(() => setPhase('saved'), 1250),
    ]
  }, [reduce])

  // Sayfa açılışında sahne bir kez oynar
  useEffect(() => {
    const t = setTimeout(play, 700)
    return () => { clearTimeout(t); timers.current.forEach(clearTimeout) }
  }, [play])

  // İmlece göre hafif eğim + ışık yansıması (yalnızca hassas işaretçide)
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const el = cardRef.current; if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    el.style.setProperty('--rx', `${(0.5 - y) * 10}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`)
    el.style.setProperty('--lx', `${x * 100}%`)
    el.style.setProperty('--ly', `${y * 100}%`)
  }
  const onLeave = () => {
    const el = cardRef.current; if (!el) return
    el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg')
  }

  return (
    <section className="qx-hero" id="hero" data-phase={phase}>
      <div className="qx-wrap qx-hero-grid">
        <div className="qx-hero-copy">
          <a className="qx-soon" href="#uygulama" onClick={scrollToId('#uygulama')}>
            <span className="qx-soon-dot" aria-hidden="true" />
            Mobil uygulamamız yakında App Store ve Google Play&apos;de
          </a>

          <h1 className="qx-h1 qx-h1-long">
            <span>Tokalaşma bitmeden</span>
            <span>rehberindesin.</span>
          </h1>

          <p className="qx-lede">
            Q-Kart&apos;ı karşındakinin telefonuna yaklaştır; adın, numaran ve sosyal hesapların tek
            dokunuşta onun rehberine geçsin. Karşı tarafın uygulama indirmesine gerek yok.
          </p>

          <div className="qx-actions">
            <a href="#siparis" className="qx-btn qx-btn-solid" onClick={scrollToId('#siparis')}>
              Kartını sipariş et
            </a>
            <a href="#nasil" className="qx-btn qx-btn-line" onClick={scrollToId('#nasil')}>
              Nasıl çalıştığını gör
            </a>
          </div>

          <ul className="qx-specs" aria-label="Kartın özellikleri">
            <li>NFC ve QR aynı kartta</li>
            <li>Bilgilerin değişir, kart aynı kalır</li>
            <li>Türkiye&apos;de tasarlandı</li>
          </ul>
        </div>

        <div className="qx-stage">
          {/* Telefon: karttan gelen kişiyi kaydeder */}
          <div className="qx-phone" aria-live="polite">
            <div className="qx-phone-screen">
              <div className="qx-lock">
                <span className="qx-lock-time">09:41</span>
                <span className="qx-lock-hint">Kartı telefonun arkasına yaklaştır</span>
              </div>
              <div className="qx-sheet" aria-hidden={phase !== 'saved'}>
                <div className="qx-sheet-av" aria-hidden="true">DA</div>
                <div className="qx-sheet-name">Deniz Aydın</div>
                <div className="qx-sheet-role">Kurucu, Atlas Studio</div>
                <div className="qx-sheet-ok">
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 10.5l3.2 3L15 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Kişilere kaydedildi
                </div>
                <dl className="qx-sheet-rows">
                  <div><dt>Telefon</dt><dd>+90 532 000 00 00</dd></div>
                  <div><dt>E-posta</dt><dd>deniz@atlas.studio</dd></div>
                  <div><dt>Instagram</dt><dd>@atlasstudio</dd></div>
                </dl>
              </div>
            </div>
            <span className="qx-ring r1" aria-hidden="true" />
            <span className="qx-ring r2" aria-hidden="true" />
            <span className="qx-ring r3" aria-hidden="true" />
          </div>

          {/* Kart: gerçek ID-1 oranı (85,6 × 54 mm) */}
          <button
            ref={cardRef}
            type="button"
            className="qx-card"
            onClick={play}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            aria-label="Kartı telefona dokundur (animasyonu tekrar oynatır)"
          >
            <span className="qx-card-face">
              <span className="qx-card-top">
                <span className="qx-card-brand">Q-Kart</span>
                <NfcGlyph />
              </span>
              <span className="qx-card-bottom">
                <span className="qx-card-name">Deniz Aydın</span>
                <span className="qx-card-role">Kurucu, Atlas Studio</span>
              </span>
              <span className="qx-card-shine" aria-hidden="true" />
            </span>
          </button>

          <button type="button" className="qx-replay" onClick={play}>
            Tekrar dokundur
          </button>
        </div>
      </div>
    </section>
  )
}

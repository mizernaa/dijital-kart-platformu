'use client'
import { LazyVideo } from './LazyVideo'

const goTo = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
}

// Tam genişlik video arası: kartın fiziksel hâli. Video yalnızca ekrana gelince yüklenir.
export default function VideoShowcase() {
  return (
    <section className="qx-show" id="kart">
      <LazyVideo className="qx-show-video" src="/assets/card-reveal.mp4" poster="/assets/card-reveal-poster.jpg" />
      <div className="qx-wrap qx-show-inner">
        <h2 className="qx-h2">Bir kart kadar<br />kişisel.</h2>
        <p className="qx-intro">
          Mat siyah gövde, lazerle kazınmış isim. Masaya koyduğun anda fark edilen bir ilk izlenim.
        </p>
        <a href="#fiyat" className="qx-btn qx-btn-light" onClick={goTo('#fiyat')}>Kart modellerini gör</a>
      </div>
    </section>
  )
}

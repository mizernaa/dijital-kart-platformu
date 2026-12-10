'use client'
import { useEffect, useState } from 'react'

import type { Plan } from '@/lib/plans'

// Paketler admin panelinden (PricingPlan) gelir; sunucuda çekilip prop olarak verilir.
// Sunucu çekemediyse (API kapalıydı) istemcide bir kez daha denenir.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const IMG: Record<string, string> = {
  klasik: '/assets/v2/plan-klasik.webp',
  metal: '/assets/v2/plan-metal.webp',
  ahsap: '/assets/v2/plan-ahsap.webp',
  // Anahtarlıkta ürünün kendisi yerine kullanım anı (okutup Instagram'ı vermek) daha çok şey anlatıyor
  anahtarlik: '/assets/v2/plan-anahtarlik-sahne.webp',
  kurumsal: '/assets/v2/plan-kurumsal.webp',
}

export default function Pricing({ initialPlans = [] }: { initialPlans?: Plan[] }) {
  const [plans, setPlans] = useState<Plan[]>(initialPlans)

  useEffect(() => {
    if (initialPlans.length) return
    fetch(`${API_URL}/p/plans`)
      .then(r => r.json())
      .then(d => { if (d.success) setPlans(d.data) })
      .catch(() => {})
  }, [])

  // Paket seçilince sipariş formundaki model alanını doldur ve forma in
  const selectPlan = (slug: string) => {
    const select = document.querySelector('#fPlan') as HTMLSelectElement | null
    if (select) {
      // React kontrollü <select>: değeri yerel setter ile yazıp change olayı gönder
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set
      setter?.call(select, slug)
      select.dispatchEvent(new Event('change', { bubbles: true }))
    }
    document.querySelector('#siparis')?.scrollIntoView({ behavior: 'smooth' })
  }

  if (plans.length === 0) return null

  return (
    <section className="qx-sec qx-light" id="fiyat">
      <div className="qx-wrap">
        <header className="qx-head">
          <h2 className="qx-h2">Kartını seç.</h2>
          <p className="qx-intro">Kartı bir kez alırsın; dijital profilin her pakette dahil.</p>
        </header>
        <div className="qx-plans">
          {plans.map(plan => (
            <article className={`qx-plan${plan.featured ? ' is-featured' : ''}`} key={plan.id}>
              {IMG[plan.slug] ? (
                <div className="qx-plan-img">
                  <img src={IMG[plan.slug]} alt={plan.displayName} loading="lazy" />
                </div>
              ) : (
                // Görseli henüz olmayan ürün: kart hizası bozulmasın diye aynı oranda sade alan
                <div className="qx-plan-img is-empty" aria-hidden="true"><span>{plan.displayName}</span></div>
              )}
              <div className="qx-plan-body">
                <div className="qx-plan-top">
                  <h3>{plan.displayName}</h3>
                  {plan.featured && <span className="qx-plan-flag">Önerilen</span>}
                </div>
                <p className="qx-plan-tag">{plan.tagline}</p>
                <p className="qx-plan-price">
                  {plan.price != null ? (
                    <><b>{plan.price}</b> <span>{plan.currency}</span></>
                  ) : (
                    <b className="qx-plan-quote">{plan.priceLabel}</b>
                  )}
                  {plan.period && <small>{plan.period}</small>}
                </p>
                <ul className="qx-ticks">
                  {plan.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                <button className={`qx-btn ${plan.featured ? 'qx-btn-brass' : 'qx-btn-line'}`} onClick={() => selectPlan(plan.slug)}>
                  {plan.ctaText}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

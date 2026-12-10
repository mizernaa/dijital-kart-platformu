'use client'
import { useState } from 'react'
import { FAQS, type Faq as FaqItem } from '@/lib/faqs'

export default function Faq({ items = FAQS }: { items?: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="qx-sec qx-light" id="sss">
      <div className="qx-wrap qx-faq">
        <header>
          <h2 className="qx-h2">Sık<br />sorulanlar.</h2>
          <p className="qx-intro">Kart, profil ve sipariş hakkında en çok merak edilenler.</p>
        </header>
        <div className="qx-faq-list">
          {items.map((f, i) => {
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

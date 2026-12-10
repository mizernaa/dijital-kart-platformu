'use client'
import { useState, useCallback, type FormEvent } from 'react'
import type { Plan } from '@/lib/plans'

const EyeSvg = ({ open }: { open: boolean }) => open ? (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/></svg>
) : (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
)

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000'

function generateUsername(email: string): string {
  const prefix = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 15)
  const suffix = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}${suffix}`
}

const priceText = (p: Plan) => (p.price != null ? `${p.currency}${p.price}` : p.priceLabel || '')

export default function OrderForm({ plans = [] }: { plans?: Plan[] }) {
  const defaultPlan = plans.find(p => p.featured)?.slug || plans[0]?.slug || ''
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', plan: defaultPlan,
  })
  const [accepted, setAccepted] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'form' | 'creating' | 'done'>('form')
  const [existingEmail, setExistingEmail] = useState(false)

  const update = useCallback((field: string, value: string) => {
    setFormData((p) => ({ ...p, [field]: value }))
    setErrors((p) => { const n = { ...p }; delete n[field]; return n })
    if (field === 'email') setExistingEmail(false)
  }, [])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!formData.name.trim()) e.name = 'Ad soyad gerekli'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Geçerli bir e-posta adresi girin'
    if (formData.password.length < 8) e.password = 'Şifre en az 8 karakter olmalı'
    if (!accepted) e.accepted = 'Devam etmek için ön bilgilendirme formunu ve mesafeli satış sözleşmesini onaylaman gerekiyor'
    return e
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    setExistingEmail(false)

    try {
      // 1. Kullanıcı kaydı oluştur
      const username = generateUsername(formData.email)
      const regRes = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          email: formData.email,
          password: formData.password,
          name: formData.name.trim(),
        }),
      })

      if (!regRes.ok) {
        const regData = await regRes.json()
        if (regRes.status === 409) {
          setExistingEmail(true)
          setLoading(false)
          return
        }
        throw new Error(regData.message || 'Kayıt hatası')
      }

      setStep('creating')

      // 2. Panel girişine yönlendir (e-posta ön-dolu). Giriş sonrası panelde seçilen
      //    ürünle sipariş sayfası açılır: adres, telefon ve kart tasarımı orada girilir.
      //    Oturum panel origin'inde kurulur; çapraz-origin aktarımı yapılmaz.
      setTimeout(() => {
        window.location.href = `${DASHBOARD_URL}/login?email=${encodeURIComponent(formData.email)}&welcome=1${formData.plan ? `&urun=${encodeURIComponent(formData.plan)}` : ''}`
      }, 1500)

    } catch (err: any) {
      setErrors({ name: err.message || 'Bir hata oluştu, lütfen tekrar deneyin.' })
      setLoading(false)
    }
  }

  if (step === 'creating') {
    return (
      <section className="qx-sec qx-dark" id="siparis">
        <div className="qx-wrap qx-order-done" role="status">
          <div className="qx-order-done-mark" aria-hidden="true">✓</div>
          <h2 className="qx-h2">Hesabın oluşturuldu.</h2>
          <p className="qx-intro">
            Panel girişine yönlendiriliyorsun. Giriş yap; teslimat adresini ve kartına basılacakları girip siparişini tamamla.
          </p>
          <div style={{ marginTop: 24, width: 40, height: 4, background: 'var(--accent)', borderRadius: 2, margin: '24px auto 0', animation: 'progress-bar 2s linear forwards' }} />
          <style>{`@keyframes progress-bar { from { width: 0 } to { width: 200px } }`}</style>
        </div>
      </section>
    )
  }

  return (
    <section className="qx-sec qx-dark" id="siparis">
      <div className="qx-wrap order-grid">
        <div className="order-copy">
          <h2 className="qx-h2">Kartını bugün<br/>sipariş et.</h2>
          <p className="qx-intro">Formu doldur; hesabın hemen açılır. Panelde kartına basılacakları seçip siparişini tamamlarsın, kartın hazırlanırken dijital profilini tasarlarsın.</p>
          <ul className="qx-ticks">
            <li>1-3 iş günü içinde kargoda</li>
            <li>Türkiye geneli ücretsiz kargo</li>
            <li>14 gün içinde iade hakkı</li>
          </ul>
        </div>

        <div className="order-card">
          <form id="orderForm" noValidate onSubmit={submit}>
            <div className="form-row">
              <label htmlFor="fName">Ad Soyad</label>
              <input
                className={`field${formData.name ? ' filled' : ''}${errors.name ? ' invalid' : ''}`}
                id="fName" type="text" placeholder="Adınız Soyadınız" autoComplete="name"
                value={formData.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </div>

            <div className="form-row">
              <label htmlFor="fEmail">E-posta</label>
              <input
                className={`field${formData.email ? ' filled' : ''}${errors.email || existingEmail ? ' invalid' : ''}`}
                id="fEmail" type="email" placeholder="ornek@mail.com"
                value={formData.email}
                onChange={(e) => update('email', e.target.value)}
              />
            </div>

            {existingEmail && (
              <div style={{ marginTop: -8, marginBottom: 12, fontSize: 13, color: '#e57373' }}>
                Bu e-posta ile zaten hesap var.{' '}
                <a href={`${DASHBOARD_URL}/login?email=${encodeURIComponent(formData.email)}${formData.plan ? `&urun=${encodeURIComponent(formData.plan)}` : ''}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  Giriş yap
                </a>
              </div>
            )}

            <div className="form-row">
              <label htmlFor="fPassword">Şifre <span style={{ fontWeight: 400, color: 'var(--fg-2)', fontSize: 12 }}>(dijital profil girişiniz)</span></label>
              <div style={{ position: 'relative' }}>
                <input
                  className={`field${formData.password ? ' filled' : ''}${errors.password ? ' invalid' : ''}`}
                  id="fPassword"
                  type={showPw ? 'text' : 'password'}
                  placeholder="En az 8 karakter"
                  value={formData.password}
                  onChange={(e) => update('password', e.target.value)}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(p => !p)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--fg-2)', padding: 0,
                  }}
                  tabIndex={-1}
                  aria-label={showPw ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  <EyeSvg open={showPw} />
                </button>
              </div>
            </div>

            <div className="form-row">
              <label htmlFor="fPlan">Ürün</label>
              <select
                className="field"
                id="fPlan"
                value={formData.plan}
                onChange={(e) => update('plan', e.target.value)}
              >
                {plans.map(p => (
                  <option key={p.slug} value={p.slug}>{p.displayName}{priceText(p) ? ` — ${priceText(p)}` : ''}</option>
                ))}
              </select>
              <p className="order-note" style={{ marginTop: 6, textAlign: 'left' }}>Logo, isim, ünvan ve teslimat adresini bir sonraki adımda panelde gireceksin.</p>
            </div>

            <label className={`qx-consent${errors.accepted ? ' invalid' : ''}`}>
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => { setAccepted(e.target.checked); setErrors(p => { const n = { ...p }; delete n.accepted; return n }) }}
              />
              <span>
                <a href="/on-bilgilendirme" target="_blank">Ön bilgilendirme formunu</a> ve{' '}
                <a href="/mesafeli-satis" target="_blank">mesafeli satış sözleşmesini</a> okudum, onaylıyorum.
              </span>
            </label>
            <p className="qx-consent-note">
              Kişisel verilerin <a href="/kvkk" target="_blank">KVKK aydınlatma metni</a> kapsamında işlenir. Hesap oluşturarak{' '}
              <a href="/kullanim-kosullari" target="_blank">kullanım koşullarını</a> kabul etmiş olursun.
            </p>

            <div className="form-msg" role="alert">
              {Object.values(errors)[0] || ''}
            </div>

            <button className={`btn btn-primary btn-lg${loading ? ' loading' : ''}`} type="submit" disabled={loading}>
              <span className="spin" aria-hidden="true"/>
              <span className="btn-label">{loading ? 'Hesap oluşturuluyor…' : 'Üye ol ve siparişe devam et'}</span>
            </button>

            <p className="order-note">
              Zaten üye misin?{' '}
              <a href={`${DASHBOARD_URL}/login${formData.plan ? `?urun=${encodeURIComponent(formData.plan)}` : ''}`} style={{ color: 'var(--accent)' }}>Giriş yap</a> ya da Google ile devam et.
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}

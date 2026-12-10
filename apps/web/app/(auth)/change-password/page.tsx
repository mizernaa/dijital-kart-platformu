'use client'
import { useEffect, useState } from 'react'
import { SITE_URL } from '@/lib/site'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { api } from '@/lib/api'
import { getAuthUser, isLoggedIn } from '@/lib/auth'

// İlk giriş (admin tarafından oluşturulan hesap) veya admin şifre sıfırlaması
// sonrası zorunlu şifre değiştirme. Giriş sayfası passwordChanged=false olanları
// buraya yönlendirir.
export default function ChangePasswordPage() {
  const router = useRouter()
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isLoggedIn()) router.replace('/login')
  }, [router])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Yeni şifre en az 8 karakter olmalı.'); return }
    if (password !== password2) { setError('Yeni şifreler eşleşmiyor.'); return }
    if (password === current) { setError('Yeni şifre mevcut şifreyle aynı olamaz.'); return }
    setLoading(true)
    try {
      // Bu cihazın oturumu açık kalır; diğer cihazlardaki oturumlar kapatılır.
      await api.post('/auth/change-password', {
        currentPassword: current,
        newPassword: password,
        refreshToken: Cookies.get('refreshToken'),
      })
      const user = getAuthUser()
      if (user) localStorage.setItem('authUser', JSON.stringify({ ...user, passwordChanged: true }))

      const card = new URLSearchParams(window.location.search).get('card')
      if (user?.role === 'CUSTOMER' && card) {
        try {
          await api.post('/customer/cards/claim', { code: card })
          router.replace('/dashboard?kart=etkin')
        } catch (err: unknown) {
          const m = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
          router.replace('/dashboard?kart=hata&neden=' + encodeURIComponent(m || 'Kart bağlanamadı.'))
        }
        return
      }
      router.replace(user?.role === 'CUSTOMER' ? '/dashboard' : '/admin/dashboard')
    } catch (err: unknown) {
      const m = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(m || 'Şifre güncellenemedi, tekrar deneyin.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <a href={SITE_URL} className="login-brand">Q-Kart</a>
        <div className="login-head">
          <h1>Şifreni belirle</h1>
          <p>Sana verilen geçici şifreyi, yalnızca senin bildiğin bir şifreyle değiştir.</p>
        </div>

        <form onSubmit={submit} className="login-form" noValidate>
          <div className="login-field-wrap">
            <label htmlFor="cur" className="login-label">Geçici şifre</label>
            <input id="cur" type="password" className="login-field" placeholder="••••••••"
              value={current} onChange={e => setCurrent(e.target.value)} autoComplete="current-password" autoFocus />
          </div>
          <div className="login-field-wrap">
            <label htmlFor="pw" className="login-label">Yeni şifre</label>
            <input id="pw" type="password" className="login-field" placeholder="En az 8 karakter"
              value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
          </div>
          <div className="login-field-wrap">
            <label htmlFor="pw2" className="login-label">Yeni şifre (tekrar)</label>
            <input id="pw2" type="password" className="login-field" placeholder="••••••••"
              value={password2} onChange={e => setPassword2(e.target.value)} autoComplete="new-password" />
          </div>
          {error && <div className="login-alert" role="alert">{error}</div>}
          <button type="submit" disabled={loading} className="login-btn">
            {loading ? 'Kaydediliyor…' : 'Şifreyi kaydet ve devam et'}
          </button>
        </form>
      </div>
    </div>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { SITE_URL } from '@/lib/site'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '@/lib/api'
import { setAuth } from '@/lib/auth'
import { GoogleButton } from '@/components/GoogleButton'

const schema = z.object({
  username: z.string().min(1, 'Kullanıcı adı gerekli'),
  password: z.string().min(1, 'Şifre gerekli'),
})

type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [welcome, setWelcome] = useState(false)
  // Ön tanımlı karttan gelindiyse (/login?card=KOD) girişten sonra kart bu hesaba bağlanır
  const [card, setCard] = useState('')
  // Tanıtım sitesinden ürün seçilerek gelindiyse (/login?urun=metal) giriş sonrası sipariş sayfası
  const [urun, setUrun] = useState('')
  const orderPath = urun ? `/dashboard/nfc?urun=${encodeURIComponent(urun)}` : ''

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  // Sipariş formundan gelen yönlendirme: e-postayı ön-doldur + karşılama göster
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const email = p.get('email')
    if (email) setValue('username', email)
    if (p.get('welcome') === '1') setWelcome(true)
    const c = p.get('card')
    if (c && /^[A-Za-z0-9-]{4,32}$/.test(c)) setCard(c.toUpperCase())
    const u = p.get('urun')
    if (u && /^[a-z0-9-]{2,40}$/.test(u)) setUrun(u)
  }, [setValue])

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', data)
      const { accessToken, refreshToken, user } = res.data.data
      setAuth({ accessToken, refreshToken }, user)

      if (!user.passwordChanged) {
        // Kartla gelindiyse kart, şifre belirlendikten sonra bağlanır.
        router.replace(card ? `/change-password?card=${encodeURIComponent(card)}` : '/change-password')
        return
      }

      if (user.role === 'CUSTOMER') {
        if (card) {
          try {
            await api.post('/customer/cards/claim', { code: card })
            router.replace('/dashboard?kart=etkin')
          } catch (e: unknown) {
            const m = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
            router.replace('/dashboard?kart=hata&neden=' + encodeURIComponent(m || 'Kart bağlanamadı.'))
          }
          return
        }
        router.replace(orderPath || '/dashboard')
      } else {
        router.replace('/admin/dashboard')
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Giriş başarısız.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      <div className="login-card">
        <a href={SITE_URL} className="login-brand">Q-Kart</a>

        <div className="login-head">
          <h1>{welcome ? 'Hesabın hazır.' : card ? 'Kartını hesabına bağla' : 'Tekrar hoş geldin'}</h1>
          <p>{welcome ? 'Belirlediğin şifreyle giriş yap, ardından siparişini tamamla. Sipariş için e-postana gelen doğrulama bağlantısına tıklaman gerekiyor.' : card ? 'Giriş yaptığında kart profiline bağlanacak.' : 'Panelini yönetmek için giriş yap.'}</p>
          {card && <p className="login-card-code">Kart kodu: <b>{card}</b></p>}
        </div>

        <GoogleButton card={card || undefined} next={orderPath || undefined} />

        <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
          <div className="login-field-wrap">
            <label htmlFor="username" className="login-label">Kullanıcı adı veya e-posta</label>
            <input
              {...register('username')}
              id="username"
              className={`login-field${errors.username ? ' invalid' : ''}`}
              placeholder="kullanici_adi veya e-posta"
              autoComplete="username"
              autoFocus
            />
            {errors.username && <span className="login-err">{errors.username.message}</span>}
          </div>

          <div className="login-field-wrap">
            <label htmlFor="password" className="login-label">Şifre</label>
            <input
              {...register('password')}
              id="password"
              type="password"
              className={`login-field${errors.password ? ' invalid' : ''}`}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {errors.password && <span className="login-err">{errors.password.message}</span>}
          </div>

          {error && (
            <div className="login-alert" role="alert">{error}</div>
          )}

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? <span className="login-spinner" aria-hidden="true" /> : null}
            {loading ? 'Giriş yapılıyor…' : 'Giriş yap'}
          </button>
        </form>

        <p className="login-back">
          <a href="/forgot-password">Şifremi unuttum</a>
        </p>
        <p className="login-back">
          Hesabın yok mu? <a href={card ? `/register?card=${card}` : "/register"}>Kayıt ol</a>
        </p>
        <p className="login-back login-home">
          <a href={SITE_URL}>Ana sayfaya dön</a>
        </p>
      </div>
    </div>
  )
}

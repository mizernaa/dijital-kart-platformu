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
  name: z.string().min(1, 'Ad soyad gerekli'),
  username: z.string().min(3, 'En az 3 karakter').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Sadece harf, rakam ve _'),
  email: z.string().email('Geçerli e-posta girin'),
  password: z.string().min(8, 'En az 8 karakter'),
})

type FormData = z.infer<typeof schema>

const SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://qansvizit.com'

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  // Ön tanımlı karttan gelindiyse (/register?card=KOD) hesap açılırken kart da bağlanır
  const [card, setCard] = useState('')
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('card')
    if (c && /^[A-Za-z0-9-]{4,32}$/.test(c)) setCard(c.toUpperCase())
  }, [])

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError('')
    try {
      const res = card
        ? await api.post(`/p/card/${encodeURIComponent(card)}/activate`, data)
        : await api.post('/auth/register', data)
      const { accessToken, refreshToken, user } = res.data.data
      setAuth({ accessToken, refreshToken }, user)
      router.replace(card ? '/dashboard?kart=etkin' : '/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Kayıt başarısız.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <a href={SITE_URL} className="login-brand">Q-Kart</a>

        <div className="login-head">
          <h1>{card ? 'Kartını etkinleştir' : 'Hesap oluştur'}</h1>
          <p>{card
            ? 'Hesabını kur; kartın otomatik olarak profiline bağlanacak.'
            : 'Dijital kartvizitini birkaç dakikada kur.'}</p>
          {card && <p className="login-card-code">Kart kodu: <b>{card}</b></p>}
        </div>

        <GoogleButton card={card || undefined} />

        <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
          <div className="login-field-wrap">
            <label htmlFor="name" className="login-label">Ad soyad</label>
            <input {...register('name')} id="name" className={`login-field${errors.name ? ' invalid' : ''}`} placeholder="Ahmet Demir" autoFocus />
            {errors.name && <span className="login-err">{errors.name.message}</span>}
          </div>
          <div className="login-field-wrap">
            <label htmlFor="username" className="login-label">Kullanıcı adı</label>
            <input {...register('username')} id="username" className={`login-field${errors.username ? ' invalid' : ''}`} placeholder="ahmetdemir" autoComplete="username" />
            {errors.username && <span className="login-err">{errors.username.message}</span>}
          </div>
          <div className="login-field-wrap">
            <label htmlFor="email" className="login-label">E-posta</label>
            <input {...register('email')} id="email" type="email" className={`login-field${errors.email ? ' invalid' : ''}`} placeholder="ornek@mail.com" />
            {errors.email && <span className="login-err">{errors.email.message}</span>}
          </div>
          <div className="login-field-wrap">
            <label htmlFor="password" className="login-label">Şifre</label>
            <input {...register('password')} id="password" type="password" className={`login-field${errors.password ? ' invalid' : ''}`} placeholder="En az 8 karakter" autoComplete="new-password" />
            {errors.password && <span className="login-err">{errors.password.message}</span>}
          </div>

          {error && <div className="login-alert" role="alert">{error}</div>}

          <p className="login-terms">
            Hesap oluşturarak <a href={`${SITE}/kullanim-kosullari`} target="_blank" rel="noopener">kullanım koşullarını</a> kabul
            etmiş olursun. Kişisel verilerin <a href={`${SITE}/kvkk`} target="_blank" rel="noopener">KVKK aydınlatma metni</a> kapsamında işlenir.
          </p>

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? <span className="login-spinner" aria-hidden="true" /> : null}
            {loading ? 'Oluşturuluyor…' : card ? 'Hesabı kur ve kartı bağla' : 'Hesap oluştur'}
          </button>
        </form>

        <p className="login-back">
          Zaten hesabın var mı? <a href={card ? `/login?card=${card}` : "/login"}>Giriş yap</a>
        </p>
      </div>
    </div>
  )
}

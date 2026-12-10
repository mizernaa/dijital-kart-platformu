'use client'
import { useEffect, useRef, useState } from 'react'
import { SITE_URL } from '@/lib/site'
import { api } from '@/lib/api'
import { getAuthUser, isLoggedIn } from '@/lib/auth'

// E-postadaki "E-postamı doğrula" bağlantısının açtığı sayfa: /verify-email?token=...
export default function VerifyEmailPage() {
  const [state, setState] = useState<'checking' | 'ok' | 'error'>('checking')
  const [message, setMessage] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const ran = useRef(false) // React geliştirme modunda effect iki kez çalışmasın (token tek kullanımlık)

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    setLoggedIn(isLoggedIn())
    const token = new URLSearchParams(window.location.search).get('token') || ''
    if (!/^[a-f0-9]{32,128}$/.test(token)) {
      setState('error')
      setMessage('Doğrulama bağlantısı eksik ya da bozuk. E-postadaki bağlantıyı yeniden aç.')
      return
    }
    api.post('/auth/verify-email', { token })
      .then(() => {
        // Panelde saklanan kullanıcı bilgisini de güncelle (uyarı bandı kaybolsun)
        const u = getAuthUser()
        if (u) localStorage.setItem('authUser', JSON.stringify({ ...u, emailVerified: true }))
        setState('ok')
      })
      .catch((err: unknown) => {
        const m = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        setState('error')
        setMessage(m || 'Doğrulama yapılamadı. Biraz sonra tekrar dene.')
      })
  }, [])

  return (
    <div className="login-page">
      <div className="login-card">
        <a href={SITE_URL} className="login-brand">Q-Kart</a>
        <div className="login-head">
          <h1>{state === 'ok' ? 'E-postan doğrulandı.' : state === 'error' ? 'Doğrulanamadı' : 'Doğrulanıyor…'}</h1>
          <p>
            {state === 'ok'
              ? 'Hesabın tamamen hazır; artık kart siparişi de verebilirsin.'
              : state === 'error'
                ? message
                : 'Bağlantın kontrol ediliyor.'}
          </p>
        </div>
        {state !== 'checking' && (
          <a href={loggedIn ? '/dashboard' : '/login'} className="login-btn" style={{ textDecoration: 'none' }}>
            {loggedIn ? 'Panele git' : 'Giriş yap'}
          </a>
        )}
      </div>
    </div>
  )
}

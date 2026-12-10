'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { setAuth } from '@/lib/auth'

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window { google?: any }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
const SCRIPT_ID = 'google-gsi'

/**
 * "Google ile devam et" düğmesi (Google Identity Services). Google'ın verdiği kimlik
 * belgesi API'de doğrulanır; hesap yoksa açılır, varsa aynı e-postalı hesaba girilir.
 * NEXT_PUBLIC_GOOGLE_CLIENT_ID tanımlı değilse hiçbir şey göstermez.
 */
// next: giriş sonrası gidilecek panel içi yol (yalnızca "/" ile başlayan iç yollar)
export function GoogleButton({ card, next }: { card?: string; next?: string }) {
  const router = useRouter()
  const box = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Google geri çağrısı ilk kurulumda bağlanır; en güncel kart koduna ref üzerinden erişilir.
  const cardRef = useRef(card)
  cardRef.current = card
  const nextRef = useRef(next)
  nextRef.current = next

  useEffect(() => {
    if (!CLIENT_ID) return

    async function onCredential(resp: { credential?: string }) {
      if (!resp.credential) return
      setBusy(true)
      setError('')
      const code = cardRef.current
      try {
        const res = await api.post('/auth/google', { credential: resp.credential, ...(code ? { card: code } : {}) })
        const { accessToken, refreshToken, user, created } = res.data.data
        setAuth({ accessToken, refreshToken }, user)
        if (user.role !== 'CUSTOMER') { router.replace('/admin/dashboard'); return }
        if (code && created) { router.replace('/dashboard?kart=etkin'); return }
        if (code) {
          // Mevcut hesaba girildi: kart ayrıca bağlanır (şifreli girişle aynı akış)
          try {
            await api.post('/customer/cards/claim', { code })
            router.replace('/dashboard?kart=etkin')
          } catch (e: unknown) {
            const m = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
            router.replace('/dashboard?kart=hata&neden=' + encodeURIComponent(m || 'Kart bağlanamadı.'))
          }
          return
        }
        router.replace(nextRef.current || '/dashboard')
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        setError(msg || 'Google ile giriş yapılamadı.')
        setBusy(false)
      }
    }

    function init() {
      const g = window.google?.accounts?.id
      if (!g || !box.current) return
      g.initialize({ client_id: CLIENT_ID, callback: onCredential, ux_mode: 'popup', context: 'signin' })
      g.renderButton(box.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'center',
        locale: 'tr',
        width: Math.min(400, box.current.offsetWidth || 360),
      })
    }

    if (window.google?.accounts?.id) { init(); return }
    let s = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (!s) {
      s = document.createElement('script')
      s.id = SCRIPT_ID
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      document.head.appendChild(s)
    }
    s.addEventListener('load', init)
    return () => s?.removeEventListener('load', init)
  }, [router])

  if (!CLIENT_ID) return null

  return (
    <div className="login-google">
      <div ref={box} className="login-google-btn" aria-busy={busy} />
      {busy && <p className="login-google-wait" role="status">Google hesabınla giriş yapılıyor…</p>}
      {error && <div className="login-alert" role="alert">{error}</div>}
      <div className="login-or" aria-hidden="true"><span>veya</span></div>
    </div>
  )
}

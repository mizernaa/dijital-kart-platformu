'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

/**
 * E-postası doğrulanmamış müşteriye panelin üstünde kalıcı uyarı + "tekrar gönder".
 * Durum her açılışta sunucudan okunur (başka sekmede doğrulandıysa band kaybolur).
 */
export function EmailVerifyBanner() {
  const [email, setEmail] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let alive = true
    api.get('/auth/me')
      .then(res => {
        const d = res.data.data
        if (alive && d.role === 'CUSTOMER' && !d.emailVerified) setEmail(d.email)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  if (!email) return null

  async function resend() {
    setSending(true)
    setNote('')
    try {
      const res = await api.post('/auth/resend-verification')
      if (res.data.data?.alreadyVerified) { setEmail(null); return }
      setNote(res.data.message || 'Bağlantı gönderildi.')
    } catch (err: unknown) {
      const m = (err as { response?: { status?: number; data?: { message?: string } } })?.response
      setNote(m?.status === 429 ? 'Çok fazla deneme oldu. Bir saat sonra tekrar dene.' : m?.data?.message || 'Gönderilemedi, biraz sonra tekrar dene.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 md:px-8 py-3 text-sm text-amber-900 flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="m-0 flex-1 min-w-[240px]">
        <strong>E-postanı doğrula.</strong> <span className="break-all">{email}</span> adresine bir doğrulama bağlantısı
        gönderdik. Doğrulamadan kart siparişi veremezsin.
        {note && <span className="block mt-1 text-amber-800">{note}</span>}
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={sending}
        className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
      >
        {sending ? 'Gönderiliyor…' : 'Bağlantıyı tekrar gönder'}
      </button>
    </div>
  )
}

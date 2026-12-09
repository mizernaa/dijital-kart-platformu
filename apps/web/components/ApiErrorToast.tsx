'use client'
import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
import { AlertCircle, X } from 'lucide-react'

/**
 * Panel genelinde güvenlik ağı: buton handler'ları (await edilmeden çağrılan
 * async fonksiyonlar) bir API hatası fırlatırsa bu bir "unhandledrejection"
 * olayına dönüşür ve eskiden kullanıcı hiçbir şey görmezdi ("Kaydet'e bastım,
 * hiçbir şey olmadı"). Burada yakalanıp sunucunun Türkçe mesajı gösterilir.
 * Hatayı zaten kendisi ele alan sayfalar etkilenmez (onlarda olay oluşmaz).
 */
export function ApiErrorToast() {
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const onRejection = (e: PromiseRejectionEvent) => {
      const err = e.reason
      if (!isAxiosError(err)) return
      // 401: api.ts zaten oturumu yenileyip gerekirse /login'e yönlendiriyor
      if (err.response?.status === 401) return
      e.preventDefault()
      const data = err.response?.data as { message?: string; errors?: unknown } | undefined
      // Alan bazlı hata varsa ("Geçersiz giriş." yerine) hangi alanın hatalı olduğunu göster
      let detail = ''
      if (data?.errors && typeof data.errors === 'object') {
        const first = Array.isArray(data.errors)
          ? (data.errors[0] as { message?: string } | undefined)?.message
          : Object.values(data.errors as Record<string, string>)[0]
        if (typeof first === 'string') detail = first
      }
      const base = data?.message || (err.response ? 'İşlem başarısız oldu. Lütfen tekrar dene.' : 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.')
      const text = detail && detail !== base ? `${base} ${detail}` : base
      setMsg(text)
      clearTimeout(timer)
      timer = setTimeout(() => setMsg(''), 6000)
    }
    window.addEventListener('unhandledrejection', onRejection)
    return () => { window.removeEventListener('unhandledrejection', onRejection); clearTimeout(timer) }
  }, [])

  if (!msg) return null
  return (
    <div role="alert" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[200] w-[min(92vw,440px)]">
      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 shadow-lg">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
        <p className="flex-1 text-sm text-gray-800">{msg}</p>
        <button onClick={() => setMsg('')} aria-label="Kapat" className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
      </div>
    </div>
  )
}

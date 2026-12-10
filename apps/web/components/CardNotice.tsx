'use client'
import { useEffect, useState } from 'react'

// Ön tanımlı kart etkinleştirmesinden sonra dashboard'a ?kart=etkin|hata ile gelinir.
export default function CardNotice() {
  const [state, setState] = useState<{ ok: boolean; reason: string } | null>(null)

  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const k = p.get('kart')
    if (k !== 'etkin' && k !== 'hata') return
    setState({ ok: k === 'etkin', reason: p.get('neden') || '' })
    // Yenilemede tekrar görünmesin
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  if (!state) return null
  return (
    <div
      role={state.ok ? 'status' : 'alert'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
        state.ok ? 'border-green-200 bg-green-50 text-green-900' : 'border-red-200 bg-red-50 text-red-900'
      }`}
    >
      <p>
        {state.ok
          ? 'Kartın profiline bağlandı. Artık kartı kime dokundurursan bu profil açılır; profilini doldurmaya başlayabilirsin.'
          : `Giriş yapıldı ama kart bağlanamadı: ${state.reason}`}
      </p>
      <button onClick={() => setState(null)} className="shrink-0 font-semibold opacity-70 hover:opacity-100" aria-label="Bildirimi kapat">
        Kapat
      </button>
    </div>
  )
}

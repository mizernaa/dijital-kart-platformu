'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { ShoppingBag, Check, Truck, Package, X, Trash2, Download, MapPin, Phone, Mail } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

type Status = 'PENDING' | 'PRODUCTION' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

interface Order {
  id: string
  status: Status
  trackingNumber: string | null
  cardModel: string | null
  address: string
  phone: string | null
  notes: string | null
  designLogoUrl: string | null
  designFirstName: string | null
  designLastName: string | null
  designTitle: string | null
  createdAt: string
  user: { id: string; username: string; email: string }
}

// Eski tanıtım sitesi formundan kalan talepler (adres/tasarım yok)
interface LegacyOrder {
  id: string; name: string; phone: string; email: string; plan: string; note: string | null; createdAt: string
}

const STATUS_LABELS: Record<Status, string> = {
  PENDING: 'Bekliyor',
  PRODUCTION: 'Onaylandı · Üretimde',
  SHIPPED: 'Kargoda',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal',
}
const STATUS_COLORS: Record<Status, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PRODUCTION: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}
const FILTERS: ('' | Status)[] = ['', 'PENDING', 'PRODUCTION', 'SHIPPED', 'DELIVERED', 'CANCELLED']

const btn = 'flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'' | Status>('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [shipId, setShipId] = useState<string | null>(null)
  const [tracking, setTracking] = useState('')
  const [toast, setToast] = useState('')
  const [legacy, setLegacy] = useState<LegacyOrder[]>([])

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 5000) }

  const fetchOrders = async (p = 1) => {
    try {
      const params = new URLSearchParams({ page: String(p), ...(filter ? { status: filter } : {}) })
      const res = await api.get(`/admin/nfc-orders?${params}`)
      setOrders(res.data.data)
      setTotal(res.data.meta.total)
      setTotalPages(Math.max(1, res.data.meta.totalPages))
      setPage(p)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchOrders(1) }, [filter])
  useEffect(() => { api.get('/admin/orders').then(r => setLegacy(r.data.data || [])).catch(() => {}) }, [])

  const update = async (o: Order, data: { status?: Status; trackingNumber?: string | null }) => {
    setBusy(o.id)
    try {
      const res = await api.put(`/admin/nfc-orders/${o.id}`, data)
      setOrders(prev => prev.map(x => x.id === o.id ? { ...x, ...res.data.data } : x))
      if (res.data.customerNotified === true) flash('Sipariş onaylandı, müşteriye e-posta gönderildi.')
      else if (res.data.customerNotified === false) flash('Sipariş onaylandı ama müşteriye e-posta gönderilemedi.')
    } finally { setBusy(null) }
  }

  const ship = async (o: Order) => {
    await update(o, { status: 'SHIPPED', trackingNumber: tracking.trim() || null })
    setShipId(null); setTracking('')
  }

  const remove = async (o: Order) => {
    if (!confirm(`${o.user.username} kullanıcısının siparişi kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return
    setBusy(o.id)
    try {
      await api.delete(`/admin/nfc-orders/${o.id}`)
      setOrders(prev => prev.filter(x => x.id !== o.id))
      setTotal(t => t - 1)
    } finally { setBusy(null) }
  }

  const removeLegacy = async (o: LegacyOrder) => {
    if (!confirm(`${o.name} adlı kişinin eski talebi kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return
    await api.delete(`/admin/orders/${o.id}`)
    setLegacy(prev => prev.filter(x => x.id !== o.id))
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Yükleniyor...</div>

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <ShoppingBag size={24} className="text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">Siparişler</h1>
          <span className="bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full">{total}</span>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {FILTERS.map(s => (
          <button key={s} onClick={() => { setLoading(true); setFilter(s) }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s ? STATUS_LABELS[s] : 'Tümü'}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">Bu durumda sipariş yok.</div>
      ) : (
        <div className="space-y-4">
          {orders.map(o => {
            const name = [o.designFirstName, o.designLastName].filter(Boolean).join(' ')
            const hasDesign = !!(o.designLogoUrl || name || o.designTitle)
            return (
              <div key={o.id} className={`card p-5 ${o.status === 'PENDING' ? 'border-l-4 border-l-yellow-400' : ''}`}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {o.cardModel && <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-gray-900 text-white">{o.cardModel}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[o.status]}`}>{STATUS_LABELS[o.status]}</span>
                      {o.status === 'PENDING' && <span className="text-xs bg-yellow-400 text-yellow-950 px-2 py-0.5 rounded-full">Yeni</span>}
                    </div>

                    <p className="font-semibold text-gray-900">{o.user.username}</p>
                    <div className="mt-1 space-y-0.5 text-sm text-gray-500">
                      <p className="flex items-center gap-1.5"><Mail size={13} className="shrink-0" />{o.user.email}</p>
                      {o.phone && <p className="flex items-center gap-1.5"><Phone size={13} className="shrink-0" /><a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`} className="hover:underline">{o.phone}</a></p>}
                      <p className="flex items-start gap-1.5"><MapPin size={13} className="shrink-0 mt-1" /><span className="whitespace-pre-wrap">{o.address}</span></p>
                    </div>

                    {hasDesign ? (
                      <div className="mt-3 flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                        {o.designLogoUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`${API_URL}${o.designLogoUrl}`} alt="Logo" className="w-14 h-14 object-contain rounded-lg border border-gray-200 bg-white p-1 shrink-0" />
                        )}
                        <div className="min-w-0 text-sm">
                          <p className="text-gray-900 font-medium">{name || 'İsim yok'}</p>
                          <p className="text-gray-500">{o.designTitle || 'Ünvan yok'}</p>
                          {o.designLogoUrl && (
                            <a href={`${API_URL}${o.designLogoUrl}`} download target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-0.5">
                              <Download size={12} /> Logoyu indir (PNG)
                            </a>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-gray-400">Tasarım bilgisi girilmemiş.</p>
                    )}

                    {o.notes && <p className="text-sm text-gray-500 mt-2 italic">&ldquo;{o.notes}&rdquo;</p>}
                    {o.trackingNumber && <p className="text-sm text-gray-600 mt-2">Kargo takip: <strong>{o.trackingNumber}</strong></p>}
                    <p className="text-xs text-gray-400 mt-2">{new Date(o.createdAt).toLocaleString('tr-TR')}</p>
                  </div>

                  <div className="flex sm:flex-col gap-1.5 shrink-0 flex-wrap">
                    {o.status === 'PENDING' && (
                      <button disabled={busy === o.id} onClick={() => update(o, { status: 'PRODUCTION' })}
                        title="Müşteriye onay e-postası gider"
                        className={`${btn} bg-blue-50 text-blue-700 hover:bg-blue-100`}>
                        <Check size={12} /> Onayla
                      </button>
                    )}
                    {o.status === 'PRODUCTION' && shipId !== o.id && (
                      <button disabled={busy === o.id} onClick={() => { setShipId(o.id); setTracking(o.trackingNumber || '') }}
                        className={`${btn} bg-purple-50 text-purple-700 hover:bg-purple-100`}>
                        <Truck size={12} /> Kargola
                      </button>
                    )}
                    {shipId === o.id && (
                      <div className="flex flex-col gap-1.5 w-44">
                        <input autoFocus className="input text-xs py-1.5" placeholder="Takip no (opsiyonel)" value={tracking}
                          onChange={e => setTracking(e.target.value)} maxLength={100}
                          onKeyDown={e => { if (e.key === 'Enter') ship(o); if (e.key === 'Escape') setShipId(null) }} />
                        <div className="flex gap-1.5">
                          <button disabled={busy === o.id} onClick={() => ship(o)} className={`${btn} flex-1 bg-purple-600 text-white hover:bg-purple-700`}>Kargoya ver</button>
                          <button onClick={() => setShipId(null)} className={`${btn} bg-gray-100 text-gray-600 hover:bg-gray-200`} aria-label="Vazgeç"><X size={12} /></button>
                        </div>
                      </div>
                    )}
                    {o.status === 'SHIPPED' && (
                      <button disabled={busy === o.id} onClick={() => update(o, { status: 'DELIVERED' })}
                        className={`${btn} bg-green-50 text-green-700 hover:bg-green-100`}>
                        <Package size={12} /> Teslim Edildi
                      </button>
                    )}
                    {!['DELIVERED', 'CANCELLED'].includes(o.status) && shipId !== o.id && (
                      <button disabled={busy === o.id} onClick={() => update(o, { status: 'CANCELLED' })}
                        className={`${btn} bg-red-50 text-red-700 hover:bg-red-100`}>
                        <X size={12} /> İptal
                      </button>
                    )}
                    {shipId !== o.id && (
                      <button disabled={busy === o.id} onClick={() => remove(o)}
                        className={`${btn} bg-gray-50 text-gray-500 hover:bg-gray-100`}>
                        <Trash2 size={12} /> Sil
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button disabled={page <= 1} onClick={() => fetchOrders(page - 1)} className="btn-secondary disabled:opacity-40">← Önceki</button>
          <span className="px-4 py-2 text-sm text-gray-600">{page} / {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => fetchOrders(page + 1)} className="btn-secondary disabled:opacity-40">Sonraki →</button>
        </div>
      )}

      {legacy.length > 0 && (
        <div className="mt-10">
          <h2 className="text-sm font-semibold text-gray-700 mb-1">Eski web formu talepleri ({legacy.length})</h2>
          <p className="text-xs text-gray-500 mb-3">Sitedeki eski formdan gelen, adresi olmayan talepler. Kişiyle iletişime geçip siparişi panelden vermesini isteyebilirsin.</p>
          <div className="space-y-2">
            {legacy.map(o => (
              <div key={o.id} className="card p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="font-medium text-gray-900">{o.name} <span className="ml-1 text-xs text-gray-500">{o.plan}</span></p>
                  <p className="text-gray-500">{o.phone} · {o.email}</p>
                  {o.note && <p className="text-gray-500 italic">&ldquo;{o.note}&rdquo;</p>}
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(o.createdAt).toLocaleString('tr-TR')}</p>
                </div>
                <button onClick={() => removeLegacy(o)} className={`${btn} bg-gray-50 text-gray-500 hover:bg-gray-100`}>
                  <Trash2 size={12} /> Sil
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>
      )}
    </div>
  )
}

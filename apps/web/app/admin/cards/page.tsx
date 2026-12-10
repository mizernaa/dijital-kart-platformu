'use client'
import { useCallback, useEffect, useState } from 'react'
import { CreditCard, Download, Plus } from 'lucide-react'
import { api } from '@/lib/api'

type Status = 'UNASSIGNED' | 'ACTIVE' | 'DISABLED'
interface CardRow {
  id: string
  code: string
  batch: string | null
  status: Status
  activatedAt: string | null
  createdAt: string
  user: { username: string; profile: { slug: string; displayName: string } | null } | null
}
interface Batch { batch: string; total: number; UNASSIGNED: number; ACTIVE: number; DISABLED: number }

const STATUS_LABEL: Record<Status, string> = { UNASSIGNED: 'Bekliyor', ACTIVE: 'Etkin', DISABLED: 'İptal' }
const STATUS_COLOR: Record<Status, string> = {
  UNASSIGNED: 'bg-amber-50 text-amber-800',
  ACTIVE: 'bg-green-50 text-green-800',
  DISABLED: 'bg-gray-100 text-gray-600',
}
const errMsg = (e: unknown, fallback: string) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback

export default function AdminCardsPage() {
  const [batches, setBatches] = useState<Batch[]>([])
  const [items, setItems] = useState<CardRow[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [publicSite, setPublicSite] = useState('')
  const [filter, setFilter] = useState({ batch: '', status: '', q: '' })
  const [loading, setLoading] = useState(true)

  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ count: '400', batch: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const loadBatches = useCallback(async () => {
    const r = await api.get('/admin/cards/batches')
    setBatches(r.data.data)
  }, [])

  const loadCards = useCallback(async (p = 1, f = filter) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(p) })
      if (f.batch) params.set('batch', f.batch)
      if (f.status) params.set('status', f.status)
      if (f.q.trim()) params.set('q', f.q.trim())
      const r = await api.get(`/admin/cards?${params}`)
      setItems(r.data.data.items)
      setTotal(r.data.data.total)
      setPage(r.data.data.page)
      setPageSize(r.data.data.pageSize)
      setPublicSite(r.data.data.publicSite)
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { loadBatches(); loadCards(1) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const applyFilter = (next: typeof filter) => { setFilter(next); loadCards(1, next) }

  const createBatch = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const r = await api.post('/admin/cards/batch', { count: Number(form.count), batch: form.batch })
      setMessage({ ok: true, text: `${r.data.data.created} kart üretildi (${r.data.data.batch}). Basım listesini aşağıdan indirebilirsin.` })
      setShowNew(false)
      setForm({ count: '400', batch: '' })
      await loadBatches()
      applyFilter({ batch: r.data.data.batch, status: '', q: '' })
    } catch (e) {
      setMessage({ ok: false, text: errMsg(e, 'Kartlar üretilemedi.') })
    } finally {
      setSaving(false)
    }
  }

  const download = async (batch: string) => {
    try {
      const r = await api.get('/admin/cards/export', { params: batch ? { batch } : {}, responseType: 'blob' })
      const url = URL.createObjectURL(r.data as Blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kartlar-${(batch || 'tumu').replace(/[^a-zA-Z0-9-]+/g, '-')}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setMessage({ ok: false, text: errMsg(e, 'Liste indirilemedi.') })
    }
  }

  const act = async (card: CardRow, action: 'disable' | 'enable' | 'unlink') => {
    const confirmText = {
      disable: `${card.code} iptal edilsin mi? Kart okutulduğunda artık hiçbir profil açılmaz.`,
      enable: `${card.code} kartının iptali kaldırılsın mı?`,
      unlink: `${card.code}, ${card.user?.username ?? ''} hesabından ayrılsın mı? Kart boşa çıkar ve yeni sahibi etkinleştirebilir.`,
    }[action]
    if (!window.confirm(confirmText)) return
    try {
      await api.patch(`/admin/cards/${card.id}`, { action })
      await Promise.all([loadBatches(), loadCards(page)])
    } catch (e) {
      setMessage({ ok: false, text: errMsg(e, 'İşlem yapılamadı.') })
    }
  }

  const pages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Kartlar</h1>
        <button onClick={() => setShowNew(v => !v)} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          Kart üret
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-6 max-w-2xl">
        Ön tanımlı kartlar boş basılır. Kişi kartı ilk okuttuğunda kendi hesabını kurar ve kart profiline bağlanır.
      </p>

      {message && (
        <div role={message.ok ? 'status' : 'alert'}
          className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.ok ? 'border-green-200 bg-green-50 text-green-900' : 'border-red-200 bg-red-50 text-red-900'}`}>
          {message.text}
        </div>
      )}

      {showNew && (
        <div className="card p-5 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Yeni kart partisi</h2>
          <div className="grid gap-4 sm:grid-cols-[140px_1fr_auto] items-end">
            <div>
              <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-1">Adet</label>
              <input id="count" type="number" min={1} max={2000} className="input"
                value={form.count} onChange={e => setForm({ ...form, count: e.target.value })} />
            </div>
            <div>
              <label htmlFor="batch" className="block text-sm font-medium text-gray-700 mb-1">Parti adı</label>
              <input id="batch" className="input" placeholder="Örn. Aralık 2026 fuar"
                value={form.batch} onChange={e => setForm({ ...form, batch: e.target.value })} />
            </div>
            <button onClick={createBatch} disabled={saving || !form.batch.trim() || !Number(form.count)} className="btn-primary disabled:opacity-50">
              {saving ? 'Üretiliyor…' : `${Number(form.count) || 0} kart üret`}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">Her karta tahmin edilemeyen 8 karakterlik bir kod verilir. Basım firmasına CSV listesini gönder; NFC çipe ve QR koda “NFC/QR adresi” sütunu yazılır.</p>
        </div>
      )}

      {batches.length > 0 && (
        <div className="card overflow-x-auto mb-6">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-semibold text-gray-500">
                <th className="px-4 py-3">Parti</th>
                <th className="px-4 py-3">Toplam</th>
                <th className="px-4 py-3">Bekliyor</th>
                <th className="px-4 py-3">Etkin</th>
                <th className="px-4 py-3">İptal</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {batches.map(b => (
                <tr key={b.batch || '-'} className="text-sm">
                  <td className="px-4 py-3 font-medium text-gray-900">{b.batch || 'Partisiz'}</td>
                  <td className="px-4 py-3 text-gray-700">{b.total}</td>
                  <td className="px-4 py-3 text-amber-800">{b.UNASSIGNED}</td>
                  <td className="px-4 py-3 text-green-800">{b.ACTIVE}</td>
                  <td className="px-4 py-3 text-gray-500">{b.DISABLED}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => applyFilter({ batch: b.batch, status: '', q: '' })} className="text-xs font-semibold text-blue-600 hover:underline">Kartları göster</button>
                      <button onClick={() => download(b.batch)} className="flex items-center gap-1 text-xs font-semibold text-gray-700 hover:underline">
                        <Download size={13} /> Basım listesi (CSV)
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <select aria-label="Parti" value={filter.batch} onChange={e => applyFilter({ ...filter, batch: e.target.value })} className="input w-48">
          <option value="">Tüm partiler</option>
          {batches.filter(b => b.batch).map(b => <option key={b.batch} value={b.batch}>{b.batch}</option>)}
        </select>
        <select aria-label="Durum" value={filter.status} onChange={e => applyFilter({ ...filter, status: e.target.value })} className="input w-40">
          <option value="">Tüm durumlar</option>
          {(Object.keys(STATUS_LABEL) as Status[]).map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <form onSubmit={e => { e.preventDefault(); loadCards(1) }} className="flex gap-2">
          <input aria-label="Kod ya da kullanıcı adı ara" placeholder="Kod ya da kullanıcı adı" className="input w-56"
            value={filter.q} onChange={e => setFilter({ ...filter, q: e.target.value })} />
          <button type="submit" className="btn-secondary">Ara</button>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Yükleniyor…</div>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <CreditCard size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">{batches.length ? 'Bu filtreye uyan kart yok.' : 'Henüz kart üretilmedi. “Kart üret” ile ilk partiyi oluştur.'}</p>
        </div>
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs font-semibold text-gray-500">
                  <th className="px-4 py-3">Kod</th>
                  <th className="px-4 py-3">Parti</th>
                  <th className="px-4 py-3">Durum</th>
                  <th className="px-4 py-3">Sahibi</th>
                  <th className="px-4 py-3">Etkinleştirme</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map(c => (
                  <tr key={c.id} className="text-sm hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <a href={`${publicSite}/k/${c.code}`} target="_blank" rel="noreferrer"
                        className="font-semibold tracking-wider text-gray-900 hover:underline">{c.code}</a>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.batch || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[c.status]}`}>{STATUS_LABEL[c.status]}</span>
                    </td>
                    <td className="px-4 py-3">
                      {c.user ? (
                        <a href={`${publicSite}/u/${c.user.profile?.slug ?? c.user.username}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          {c.user.profile?.displayName || c.user.username}
                        </a>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{c.activatedAt ? new Date(c.activatedAt).toLocaleDateString('tr-TR') : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-3 text-xs font-semibold">
                        {c.user && c.status !== 'DISABLED' && (
                          <button onClick={() => act(c, 'unlink')} className="text-gray-700 hover:underline">Hesaptan ayır</button>
                        )}
                        {c.status === 'DISABLED'
                          ? <button onClick={() => act(c, 'enable')} className="text-blue-600 hover:underline">İptali kaldır</button>
                          : <button onClick={() => act(c, 'disable')} className="text-red-600 hover:underline">İptal et</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-4 text-sm">
              <button disabled={page <= 1} onClick={() => loadCards(page - 1)} className="btn-secondary disabled:opacity-40">Önceki</button>
              <span className="text-gray-500">{page} / {pages} · {total} kart</span>
              <button disabled={page >= pages} onClick={() => loadCards(page + 1)} className="btn-secondary disabled:opacity-40">Sonraki</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

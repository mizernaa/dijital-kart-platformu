'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { SITE_URL } from '@/lib/site'
import { UserPlus, ArrowUpRight } from 'lucide-react'

interface Stats {
  users: { total: number; active: number; trial: number; passive: number; suspended: number; newThisMonth: number }
  profiles: { total: number; published: number }
  views: { today: number; thisWeek: number; thisMonth: number }
  leads: { total: number; unread: number }
  orders: {
    PENDING: number; PRODUCTION: number; SHIPPED: number; DELIVERED: number; CANCELLED: number
    thisMonth: number; revenueThisMonth: number; byProduct: { name: string; count: number }[]
  }
  todo: { unverifiedEmails: number; unpublishedProfiles: number; unassignedCards: number }
  daily: { day: string; signups: number; views: number }[]
  topProfiles: { slug: string; displayName: string; views: number }[]
}

const STATUS_LABELS: Record<string, string> = { ACTIVE: 'Aktif', PASSIVE: 'Pasif', SUSPENDED: 'Askıda', TRIAL: 'Deneme' }
const STATUS_CLASSES: Record<string, string> = { ACTIVE: 'badge-active', PASSIVE: 'badge-passive', SUSPENDED: 'badge-suspended', TRIAL: 'badge-trial' }
const fmt = (n: number) => n.toLocaleString('tr-TR')
const shortDay = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })

// Gün gün çubuk grafik (kütüphanesiz, erişilebilir özetli)
function Bars({ data, color, label }: { data: number[]; color: string; label: string }) {
  const max = Math.max(1, ...data)
  const total = data.reduce((a, b) => a + b, 0)
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-[13px] font-medium text-[#5E646D]">{label}</span>
        <span className="text-[13px] text-[#8B9099] tnum">30 günde {fmt(total)}</span>
      </div>
      <div className="flex items-end gap-[3px] h-24" role="img" aria-label={`${label}: son 30 günde toplam ${total}`}>
        {data.map((v, i) => (
          <div key={i} className="flex-1 rounded-t-[3px] min-h-[2px] transition-[height]"
            style={{ height: `${Math.max(2, (v / max) * 100)}%`, background: v ? color : '#E2E4E8' }} title={String(v)} />
        ))}
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentUsers, setRecentUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/users?limit=6')])
      .then(([s, u]) => { setStats(s.data.data); setRecentUsers(u.data.data.users) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-[#8B9099]">Yükleniyor...</div>
  if (!stats) return <div className="text-center py-20 text-red-600">Özet yüklenemedi. Sayfayı yenile.</div>

  const o = stats.orders
  const todo = [
    { n: o.PENDING, label: 'sipariş onay bekliyor', href: '/admin/orders', tone: o.PENDING ? 'urgent' : '' },
    { n: o.PRODUCTION, label: 'sipariş üretimde, kargolanacak', href: '/admin/orders', tone: o.PRODUCTION ? 'work' : '' },
    { n: stats.todo.unverifiedEmails, label: 'müşteri e-postasını doğrulamadı', href: '/admin/users', tone: '' },
    { n: stats.todo.unassignedCards, label: stats.todo.unassignedCards < 50 ? 'boş kart stokta — yeni parti üret' : 'boş kart stokta', href: '/admin/cards', tone: stats.todo.unassignedCards < 50 ? 'urgent' : '' },
  ]
  const maxProduct = Math.max(1, ...o.byProduct.map(p => p.count))
  const publishedPct = stats.profiles.total ? Math.round((stats.profiles.published / stats.profiles.total) * 100) : 0
  const today = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="max-w-[1200px]">
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[13px] text-[#8B9099] capitalize">{today}</p>
          <h1 className="text-[28px] font-bold leading-tight">Kontrol Merkezi</h1>
        </div>
        <Link href="/admin/users/new" className="btn-primary inline-flex items-center gap-2"><UserPlus size={16} /> Yeni müşteri</Link>
      </header>

      {/* Bekleyenler: yapılacak işler, sayıyla */}
      <section aria-label="Bekleyen işler" className="card grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#E2E4E8] mb-5 overflow-hidden">
        {todo.map(t => (
          <Link key={t.label} href={t.href} className="group p-5 hover:bg-[#F7F8F9] transition-colors">
            <div className="flex items-center justify-between">
              <span className={`text-[32px] font-bold leading-none tnum ${t.tone === 'urgent' ? 'text-[#B4232C]' : t.tone === 'work' ? 'text-[#7A5C24]' : 'text-[#17181B]'}`}>{fmt(t.n)}</span>
              <ArrowUpRight size={16} className="text-[#C3C6CC] group-hover:text-[#17181B] transition-colors" />
            </div>
            <p className="text-[13.5px] text-[#5E646D] mt-2 leading-snug">{t.label}</p>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* 30 günlük hareket */}
        <section className="card p-6 lg:col-span-2">
          <h2 className="font-semibold mb-5">Son 30 gün</h2>
          <div className="space-y-6">
            <Bars data={stats.daily.map(d => d.views)} color="#17181B" label="Profil görüntülenmesi" />
            <Bars data={stats.daily.map(d => d.signups)} color="#C6A15B" label="Yeni üye" />
          </div>
          {stats.daily.length > 0 && (
            <div className="flex justify-between mt-2 text-[12px] text-[#8B9099]">
              <span>{shortDay(stats.daily[0].day)}</span>
              <span>{shortDay(stats.daily[14]?.day || stats.daily[0].day)}</span>
              <span>Bugün</span>
            </div>
          )}
        </section>

        {/* Bu ay satış */}
        <section className="card p-6 flex flex-col">
          <h2 className="font-semibold">Bu ay satış</h2>
          <div className="mt-4 flex items-end gap-6">
            <div>
              <p className="text-[32px] font-bold leading-none tnum">{fmt(o.thisMonth)}</p>
              <p className="text-[13px] text-[#5E646D] mt-1.5">sipariş</p>
            </div>
            <div>
              <p className="text-[32px] font-bold leading-none tnum">₺{fmt(o.revenueThisMonth)}</p>
              <p className="text-[13px] text-[#5E646D] mt-1.5">tahmini ciro</p>
            </div>
          </div>
          <div className="mt-6 space-y-3 flex-1">
            {o.byProduct.length === 0 && <p className="text-sm text-[#8B9099]">Bu ay henüz sipariş yok.</p>}
            {o.byProduct.map(p => (
              <div key={p.name}>
                <div className="flex justify-between text-[13px] mb-1"><span className="text-[#17181B]">{p.name}</span><span className="tnum text-[#5E646D]">{p.count}</span></div>
                <div className="h-1.5 rounded-full bg-[#ECEDEF]"><div className="h-full rounded-full bg-[#C6A15B]" style={{ width: `${(p.count / maxProduct) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <p className="text-[12px] text-[#8B9099] mt-5 leading-snug">Ciro, iptal edilmeyen siparişlerin güncel liste fiyatından hesaplanır; ödeme altyapısı gelince gerçek tutara geçer.</p>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Müşteri tabanı */}
        <section className="card p-6">
          <h2 className="font-semibold mb-4">Müşteriler</h2>
          <dl className="space-y-3 text-[14px]">
            {[
              ['Toplam', stats.users.total, `bu ay +${stats.users.newThisMonth}`],
              ['Aktif', stats.users.active, ''],
              ['Deneme', stats.users.trial, ''],
              ['Askıda / pasif', stats.users.suspended + stats.users.passive, ''],
            ].map(([k, v, note]) => (
              <div key={String(k)} className="flex items-baseline justify-between">
                <dt className="text-[#5E646D]">{k}</dt>
                <dd className="tnum font-semibold">{fmt(Number(v))}{note && <span className="ml-2 text-[12px] font-normal text-[#7A5C24]">{note}</span>}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 pt-5 border-t border-[#E2E4E8]">
            <div className="flex justify-between text-[13px] mb-1.5"><span className="text-[#5E646D]">Profili yayında</span><span className="tnum font-semibold">%{publishedPct}</span></div>
            <div className="h-1.5 rounded-full bg-[#ECEDEF]"><div className="h-full rounded-full bg-[#17181B]" style={{ width: `${publishedPct}%` }} /></div>
            <p className="text-[12px] text-[#8B9099] mt-2">{fmt(stats.todo.unpublishedProfiles)} müşterinin profili henüz yayında değil.</p>
          </div>
        </section>

        {/* En çok bakılan profiller */}
        <section className="card p-6">
          <h2 className="font-semibold mb-4">En çok bakılan profiller</h2>
          {stats.topProfiles.length === 0 ? (
            <p className="text-sm text-[#8B9099]">Son 30 günde görüntülenme yok.</p>
          ) : (
            <ol className="space-y-3">
              {stats.topProfiles.map((p, i) => (
                <li key={p.slug} className="flex items-center gap-3">
                  <span className="w-5 text-[13px] text-[#8B9099] tnum">{i + 1}</span>
                  <a href={`${SITE_URL}/u/${p.slug}`} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-0 truncate text-[14px] font-medium hover:underline underline-offset-2">{p.displayName}</a>
                  <span className="tnum text-[13px] text-[#5E646D]">{fmt(p.views)}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="text-[12px] text-[#8B9099] mt-5">Bugün {fmt(stats.views.today)} · bu hafta {fmt(stats.views.thisWeek)} görüntülenme</p>
        </section>

        {/* Son kayıtlar */}
        <section className="card overflow-hidden">
          <div className="px-6 pt-6 pb-3 flex items-center justify-between">
            <h2 className="font-semibold">Son kayıtlar</h2>
            <Link href="/admin/users" className="text-[13px] text-[#5E646D] hover:text-[#17181B]">Tümü</Link>
          </div>
          <ul className="divide-y divide-[#ECEDEF]">
            {recentUsers.map(u => (
              <li key={u.id}>
                <Link href={`/admin/users/${u.id}`} className="px-6 py-3 flex items-center justify-between gap-3 hover:bg-[#F7F8F9]">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium truncate">{u.username}</p>
                    <p className="text-[12px] text-[#8B9099] truncate">{new Date(u.createdAt).toLocaleDateString('tr-TR')} · {u.packageName}</p>
                  </div>
                  <span className={STATUS_CLASSES[u.status]}>{STATUS_LABELS[u.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

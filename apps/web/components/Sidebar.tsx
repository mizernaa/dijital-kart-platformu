'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Users, Package, LayoutDashboard, UserCircle,
  QrCode, BarChart2, LogOut, Settings, CreditCard,
  MessageSquare, TrendingUp, Globe, ShoppingBag, Menu, X, Tag, Sparkles, Share2,
} from 'lucide-react'
import { clearAuth, getAuthUser } from '@/lib/auth'
import { api } from '@/lib/api'
import Cookies from 'js-cookie'
import { clsx } from 'clsx'
import { useEffect, useState } from 'react'

interface NavItem {
  href: string
  group?: string
  label: string
  icon: React.ReactNode
  badge?: number
}

const adminNav: NavItem[] = [
  { href: '/admin/dashboard', label: 'Kontrol Merkezi', icon: <LayoutDashboard size={18} /> },
  { href: '/admin/orders', label: 'Siparişler', icon: <ShoppingBag size={18} />, group: 'Operasyon' },
  { href: '/admin/cards', label: 'Kart Stoku', icon: <CreditCard size={18} />, group: 'Operasyon' },
  { href: '/admin/users', label: 'Müşteriler', icon: <Users size={18} />, group: 'Müşteri' },
  { href: '/admin/packages', label: 'Paketler', icon: <Package size={18} />, group: 'Müşteri' },
  { href: '/admin/pricing', label: 'Ürünler ve Fiyatlar', icon: <Tag size={18} />, group: 'Satış' },
  { href: '/admin/analytics', label: 'Analitik', icon: <TrendingUp size={18} />, group: 'Satış' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<ReturnType<typeof getAuthUser>>(null)
  const [mounted, setMounted] = useState(false)
  const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'SUPPORT'
  const [unreadLeads, setUnreadLeads] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setUser(getAuthUser())
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isAdmin) return
    api.get('/customer/leads?limit=1')
      .then(res => setUnreadLeads(res.data.meta?.unreadCount ?? 0))
      .catch(() => {})
  }, [isAdmin])

  // Sayfa değişince mobile menüyü kapat
  useEffect(() => { setMobileOpen(false) }, [pathname])

  const customerNav: NavItem[] = [
    { href: '/dashboard', label: 'Genel Bakış', icon: <LayoutDashboard size={18} /> },
    { href: '/dashboard/profile', label: 'Profilim', icon: <UserCircle size={18} /> },
    { href: '/dashboard/design', label: 'Tasarım', icon: <Settings size={18} /> },
    { href: '/dashboard/social', label: 'Sosyal', icon: <Sparkles size={18} /> },
    { href: '/dashboard/qr', label: 'QR Kod', icon: <QrCode size={18} /> },
    { href: '/dashboard/share', label: 'Paylaş', icon: <Share2 size={18} /> },
    { href: '/dashboard/analytics', label: 'Analitik', icon: <BarChart2 size={18} /> },
    { href: '/dashboard/leads', label: 'Mesajlar', icon: <MessageSquare size={18} />, badge: unreadLeads },
    { href: '/dashboard/nfc', label: 'Siparişlerim', icon: <ShoppingBag size={18} /> },
    { href: '/dashboard/custom-domain', label: 'Özel Domain', icon: <Globe size={18} /> },
    { href: '/dashboard/package', label: 'Paketim', icon: <CreditCard size={18} /> },
    { href: '/dashboard/team', label: 'Ekip', icon: <Users size={18} /> },
  ]

  const navItems = isAdmin ? adminNav : customerNav

  const handleLogout = async () => {
    try {
      const refreshToken = Cookies.get('refreshToken')
      await api.post('/auth/logout', { refreshToken })
    } catch {}
    clearAuth()
    router.replace('/login')
  }

  // Yönetici paneli koyu (oniks + pirinç), müşteri paneli açık krem kenar çubuğu kullanır
  const dark = mounted && isAdmin

  const SidebarContent = () => (
    <>
      <div className={clsx('p-5 flex items-center justify-between', dark ? 'border-b border-white/[0.07]' : 'border-b border-[#E8E0D0]')}>
        <div className="flex items-center gap-2.5">
          <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center', dark ? 'bg-[#C6A15B]' : 'bg-[#1B1D21]')}>
            <span className={clsx('font-black text-sm', dark ? 'text-[#141518]' : 'text-[#C6A15B]')}>Q</span>
          </div>
          <div className="leading-tight">
            <span className={clsx('block font-bold text-sm', dark ? 'text-white' : 'text-[#1B1D21]')}>Q-Kart</span>
            {dark && <span className="block text-[11px] text-[#8B9099]">Yönetim</span>}
          </div>
        </div>
        <button className={clsx('md:hidden p-1 rounded-lg', dark ? 'hover:bg-white/10' : 'hover:bg-gray-100')} onClick={() => setMobileOpen(false)} aria-label="Menüyü kapat">
          <X size={18} className={dark ? 'text-[#8B9099]' : 'text-gray-500'} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {!mounted ? null : navItems.map((item, i) => (
          <div key={item.href}>
          {item.group && item.group !== navItems[i - 1]?.group && (
            <p className="px-3 pt-4 pb-1.5 text-[11px] font-semibold text-[#6B7079]">{item.group}</p>
          )}
          <Link
            href={item.href}
            className={clsx(
              'relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
              dark
                ? (pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'bg-white/[0.07] text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-[#C6A15B]'
                    : 'text-[#A7ACB4] hover:bg-white/[0.04] hover:text-white')
                : (pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'bg-[#F5E6D8] text-[#C45E2A] shadow-[inset_0_1px_2px_rgba(196,94,42,0.08)]'
                    : 'text-[#5A4A3A] hover:bg-[#F5F0E8] hover:text-[#2C2418]')
            )}
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            {item.badge != null && item.badge > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            )}
          </Link>
          </div>
        ))}
      </nav>

      <div className={clsx('p-3', dark ? 'border-t border-white/[0.07]' : 'border-t border-[#E8E0D0]')}>
        <div className={clsx('px-3 py-2 text-xs font-medium truncate', dark ? 'text-[#A7ACB4]' : 'text-[#8C7B6B]')}>
          {mounted ? user?.username : ''}
          <span className={clsx('ml-1', dark ? 'text-[#6B7079]' : 'text-[#B0A090]')}>{mounted && isAdmin ? '(Yönetici)' : ''}</span>
        </div>
        <button
          onClick={handleLogout}
          className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full',
            dark ? 'text-[#A7ACB4] hover:bg-white/[0.06] hover:text-white' : 'text-[#5A4A3A] hover:bg-red-50 hover:text-red-600')}
        >
          <LogOut size={18} />
          Çıkış Yap
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={clsx('hidden md:flex fixed inset-y-0 left-0 w-60 flex-col z-10', dark ? 'bg-[#141518]' : 'bg-[#FEFCF9] border-r border-[#E8E0D0]')}>
        <SidebarContent />
      </aside>

      {/* Mobile: hamburger button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-white border border-[#E8E0D0] rounded-xl flex items-center justify-center shadow-sm"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={18} className="text-[#5A4A3A]" />
      </button>

      {/* Mobile: overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className={clsx('relative flex flex-col w-72 max-w-[85vw] h-full z-50 shadow-xl', dark ? 'bg-[#141518]' : 'bg-[#FEFCF9]')}>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}

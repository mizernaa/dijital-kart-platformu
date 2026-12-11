import { Router } from 'express'
import { prisma } from '@dkp/database'

export const statsRouter = Router()

// GET /admin/stats — platform geneli özet istatistikler
statsRouter.get('/', async (req, res, next) => {
  try {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const startOf30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [
      totalUsers, activeUsers, trialUsers, passiveUsers, suspendedUsers,
      newThisMonth, publishedProfiles, totalProfiles,
      viewsToday, viewsThisWeek, viewsThisMonth,
      totalLeads, unreadLeads, pendingNfcOrders,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({ where: { role: 'CUSTOMER', status: 'ACTIVE' } }),
      prisma.user.count({ where: { role: 'CUSTOMER', status: 'TRIAL' } }),
      prisma.user.count({ where: { role: 'CUSTOMER', status: 'PASSIVE' } }),
      prisma.user.count({ where: { role: 'CUSTOMER', status: 'SUSPENDED' } }),
      prisma.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: startOfMonth } } }),
      prisma.profile.count({ where: { isPublished: true } }),
      prisma.profile.count(),
      prisma.analyticsEvent.count({ where: { eventType: 'PAGE_VIEW', createdAt: { gte: startOfToday } } }),
      prisma.analyticsEvent.count({ where: { eventType: 'PAGE_VIEW', createdAt: { gte: startOfWeek } } }),
      prisma.analyticsEvent.count({ where: { eventType: 'PAGE_VIEW', createdAt: { gte: startOf30Days } } }),
      prisma.leadCapture.count(),
      prisma.leadCapture.count({ where: { isRead: false } }),
      prisma.nfcOrder.count({ where: { status: 'PENDING' } }),
    ])

    // ── Kontrol merkezi ek verileri ──────────────────────────────
    const [orderGroups, monthOrders, plans, unverified, unpublished, cardGroups, signups30, views30, topViews] = await Promise.all([
      prisma.nfcOrder.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.nfcOrder.findMany({ where: { createdAt: { gte: startOfMonth }, status: { not: 'CANCELLED' } }, select: { cardModel: true } }),
      prisma.pricingPlan.findMany({ select: { displayName: true, price: true } }),
      prisma.user.count({ where: { role: 'CUSTOMER', emailVerifiedAt: null } }),
      prisma.profile.count({ where: { isPublished: false, user: { role: 'CUSTOMER' } } }),
      prisma.card.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.user.findMany({ where: { role: 'CUSTOMER', createdAt: { gte: startOf30Days } }, select: { createdAt: true } }),
      prisma.$queryRaw<{ d: Date; n: bigint }[]>`
        SELECT date_trunc('day', "createdAt") AS d, COUNT(*)::bigint AS n
        FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" >= ${startOf30Days}
        GROUP BY 1`,
      prisma.analyticsEvent.groupBy({
        by: ['profileId'], where: { eventType: 'PAGE_VIEW', createdAt: { gte: startOf30Days } },
        _count: { _all: true }, orderBy: { _count: { profileId: 'desc' } }, take: 5,
      }),
    ])

    const orders: Record<string, number> = { PENDING: 0, PRODUCTION: 0, SHIPPED: 0, DELIVERED: 0, CANCELLED: 0 }
    orderGroups.forEach(g => { orders[g.status] = g._count._all })

    // Bu ayki siparişler ürün bazında + fiyat listesinden tahmini ciro
    const priceOf = new Map(plans.map(p => [p.displayName, p.price]))
    const byProduct = new Map<string, number>()
    let revenue = 0
    monthOrders.forEach(o => {
      const k = o.cardModel || 'Belirtilmemiş'
      byProduct.set(k, (byProduct.get(k) || 0) + 1)
      revenue += priceOf.get(k) || 0
    })

    const cards: Record<string, number> = { UNASSIGNED: 0, ACTIVE: 0, DISABLED: 0 }
    cardGroups.forEach(g => { cards[g.status] = g._count._all })

    // Son 30 gün — gün gün (Türkiye saatiyle değil sunucu gününe göre; özet için yeterli)
    const dayKey = (d: Date) => d.toISOString().slice(0, 10)
    const days: string[] = []
    for (let i = 29; i >= 0; i--) days.push(dayKey(new Date(now.getTime() - i * 86400000)))
    const signMap = new Map<string, number>()
    signups30.forEach(u => signMap.set(dayKey(u.createdAt), (signMap.get(dayKey(u.createdAt)) || 0) + 1))
    const viewMap = new Map(views30.map(r => [dayKey(new Date(r.d)), Number(r.n)]))
    const daily = days.map(d => ({ day: d, signups: signMap.get(d) || 0, views: viewMap.get(d) || 0 }))

    const topProfiles = topViews.length
      ? await prisma.profile.findMany({ where: { id: { in: topViews.map(t => t.profileId) } }, select: { id: true, slug: true, displayName: true } })
      : []
    const top = topViews.map(t => {
      const p = topProfiles.find(x => x.id === t.profileId)
      return { slug: p?.slug || '', displayName: p?.displayName || '—', views: t._count._all }
    })

    res.json({
      success: true,
      data: {
        orders: { ...orders, thisMonth: monthOrders.length, revenueThisMonth: revenue, byProduct: [...byProduct].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count) },
        todo: { unverifiedEmails: unverified, unpublishedProfiles: unpublished, unassignedCards: cards.UNASSIGNED },
        cards,
        daily,
        topProfiles: top,
        users: { total: totalUsers, active: activeUsers, trial: trialUsers, passive: passiveUsers, suspended: suspendedUsers, newThisMonth },
        profiles: { total: totalProfiles, published: publishedProfiles },
        views: { today: viewsToday, thisWeek: viewsThisWeek, thisMonth: viewsThisMonth },
        leads: { total: totalLeads, unread: unreadLeads },
        nfcOrders: { pending: pendingNfcOrders },
      },
    })
  } catch (err) {
    next(err)
  }
})

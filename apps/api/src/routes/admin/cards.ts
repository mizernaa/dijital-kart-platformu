import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@dkp/database'
import { AppError } from '../../middleware/errorHandler'
import { generateCardCode } from '../../utils/cards'

export const cardsRouter = Router()

const PUBLIC_SITE = (process.env.PUBLIC_SITE_URL || 'http://localhost:3002').replace(/\/$/, '')
const STATUSES = ['UNASSIGNED', 'ACTIVE', 'DISABLED'] as const

// GET /admin/cards?batch=&status=&q=&page= — kart listesi
cardsRouter.get('/', async (req, res, next) => {
  try {
    const q = z.object({
      batch: z.string().optional(),
      status: z.enum(STATUSES).optional(),
      q: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
    }).parse(req.query)
    const take = 50
    const where = {
      ...(q.batch ? { batch: q.batch } : {}),
      ...(q.status ? { status: q.status } : {}),
      ...(q.q ? { OR: [
        { code: { contains: q.q.toUpperCase() } },
        { user: { username: { contains: q.q, mode: 'insensitive' as const } } },
      ] } : {}),
    }
    const [items, total] = await Promise.all([
      prisma.card.findMany({
        where, take, skip: (q.page - 1) * take,
        orderBy: [{ createdAt: 'desc' }, { code: 'asc' }],
        include: { user: { select: { username: true, profile: { select: { slug: true, displayName: true } } } } },
      }),
      prisma.card.count({ where }),
    ])
    res.json({ success: true, data: { items, total, page: q.page, pageSize: take, publicSite: PUBLIC_SITE } })
  } catch (err) { next(err) }
})

// GET /admin/cards/next-free — CSV sırasına göre ilk boş kart (boş çipe yazılacak kod)
cardsRouter.get('/next-free', async (_req, res, next) => {
  try {
    const card = await prisma.card.findFirst({
      where: { status: 'UNASSIGNED', userId: null },
      orderBy: [{ createdAt: 'asc' }, { code: 'asc' }],
      select: { code: true, batch: true },
    })
    if (!card) throw new AppError(404, 'Boş kart kalmadı — Kart Stoku sayfasından yeni parti üret.')
    res.json({ success: true, data: { ...card, url: `${PUBLIC_SITE}/k/${card.code}` } })
  } catch (err) { next(err) }
})

// GET /admin/cards/batches — partiler ve durum sayıları
cardsRouter.get('/batches', async (_req, res, next) => {
  try {
    const rows = await prisma.card.groupBy({ by: ['batch', 'status'], _count: { _all: true } })
    const map = new Map<string, { batch: string; total: number; UNASSIGNED: number; ACTIVE: number; DISABLED: number }>()
    for (const r of rows) {
      const key = r.batch ?? ''
      const e = map.get(key) ?? { batch: key, total: 0, UNASSIGNED: 0, ACTIVE: 0, DISABLED: 0 }
      e[r.status] += r._count._all
      e.total += r._count._all
      map.set(key, e)
    }
    res.json({ success: true, data: [...map.values()].sort((a, b) => a.batch.localeCompare(b.batch, 'tr')) })
  } catch (err) { next(err) }
})

// POST /admin/cards/batch { count, batch } — ön tanımlı kart üret
cardsRouter.post('/batch', async (req, res, next) => {
  try {
    const body = z.object({
      count: z.coerce.number().int().min(1).max(2000),
      batch: z.string().trim().min(1, 'Parti adı gerekli').max(60),
    }).safeParse(req.body)
    if (!body.success) throw new AppError(400, body.error.issues[0].message)

    // Benzersiz kodlar üret (çakışma ihtimali çok düşük ama yine de veritabanıyla kontrol et)
    const codes = new Set<string>()
    while (codes.size < body.data.count) codes.add(generateCardCode())
    const taken = await prisma.card.findMany({ where: { code: { in: [...codes] } }, select: { code: true } })
    for (const t of taken) {
      codes.delete(t.code)
      let c = generateCardCode()
      while (codes.has(c)) c = generateCardCode()
      codes.add(c)
    }

    const result = await prisma.card.createMany({
      data: [...codes].map(code => ({ code, batch: body.data.batch })),
      skipDuplicates: true,
    })
    res.status(201).json({ success: true, data: { created: result.count, batch: body.data.batch } })
  } catch (err) { next(err) }
})

// GET /admin/cards/export?batch= — basım için CSV (Excel'de Türkçe karakterler için BOM + ';')
cardsRouter.get('/export', async (req, res, next) => {
  try {
    const batch = typeof req.query.batch === 'string' && req.query.batch ? req.query.batch : undefined
    const cards = await prisma.card.findMany({
      where: batch ? { batch } : {},
      orderBy: [{ createdAt: 'asc' }, { code: 'asc' }],
      include: { user: { select: { username: true } } },
    })
    const esc = (v: string) => /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
    const label = { UNASSIGNED: 'Bekliyor', ACTIVE: 'Etkin', DISABLED: 'İptal' } as const
    const lines = [
      ['Sıra', 'Kart kodu', 'NFC/QR adresi', 'Parti', 'Durum', 'Kullanıcı', 'Etkinleştirme'].join(';'),
      ...cards.map((c, i) => [
        String(i + 1), c.code, `${PUBLIC_SITE}/k/${c.code}`, c.batch ?? '', label[c.status],
        c.user?.username ?? '', c.activatedAt ? c.activatedAt.toISOString().slice(0, 10) : '',
      ].map(esc).join(';')),
    ]
    const name = `kartlar-${(batch || 'tumu').replace(/[^a-zA-Z0-9-]+/g, '-')}.csv`
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="${name}"`)
    res.send('﻿' + lines.join('\r\n'))
  } catch (err) { next(err) }
})

// PATCH /admin/cards/:id { action } — iptal et / yeniden aç / hesaptan ayır
cardsRouter.patch('/:id', async (req, res, next) => {
  try {
    const body = z.object({ action: z.enum(['disable', 'enable', 'unlink']) }).safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Geçersiz işlem.')
    const card = await prisma.card.findUnique({ where: { id: req.params.id } })
    if (!card) throw new AppError(404, 'Kart bulunamadı.')

    const data =
      body.data.action === 'disable' ? { status: 'DISABLED' as const }
      // İptal kaldırılınca: hâlâ bir hesaba bağlıysa etkin, değilse beklemede
      : body.data.action === 'enable' ? { status: card.userId ? 'ACTIVE' as const : 'UNASSIGNED' as const }
      // Hesaptan ayır: kart boşa çıkar, yeni sahibi etkinleştirebilir
      : { status: 'UNASSIGNED' as const, userId: null, activatedAt: null }

    const updated = await prisma.card.update({ where: { id: card.id }, data })
    res.json({ success: true, data: updated })
  } catch (err) { next(err) }
})

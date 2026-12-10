import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@dkp/database'
import { AppError } from '../../middleware/errorHandler'
import { sendEmail, escapeHtml } from '../../utils/email'

export const nfcOrdersRouter = Router()

async function sendOrderApprovedEmail(o: {
  cardModel: string | null
  address: string
  designFirstName: string | null
  designLastName: string | null
  designTitle: string | null
  designLogoUrl: string | null
  user: { username: string; email: string }
}): Promise<boolean> {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
  const name = [o.designFirstName, o.designLastName].filter(Boolean).join(' ')
  const design = [
    name && `İsim: <strong>${escapeHtml(name)}</strong>`,
    o.designTitle && `Ünvan: <strong>${escapeHtml(o.designTitle)}</strong>`,
    o.designLogoUrl && 'Logo: <strong>yüklendi</strong>',
  ].filter(Boolean)
  return sendEmail({
    to: o.user.email,
    subject: 'Kart siparişin onaylandı',
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a;max-width:520px">
      <p>Merhaba ${escapeHtml(o.user.username)},</p>
      <p><strong>${escapeHtml(o.cardModel || 'NFC')}</strong> kart siparişin onaylandı ve üretime alındı. Kartın kargoya verildiğinde takip numarasını panelde görebileceksin.</p>
      ${design.length ? `<p style="margin:16px 0 4px;color:#666">Kartına basılacaklar:</p><p style="margin:0">${design.join('<br>')}</p>` : ''}
      <p style="margin:16px 0 4px;color:#666">Teslimat adresi:</p>
      <p style="margin:0;white-space:pre-wrap">${escapeHtml(o.address)}</p>
      <p style="margin:24px 0"><a href="${frontendUrl}/dashboard/nfc" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">Siparişimi takip et</a></p>    </div>`,
  })
}

// GET /admin/nfc-orders?status=PENDING&page=1
nfcOrdersRouter.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = 20
    const skip = (page - 1) * limit
    const status = req.query.status as string | undefined

    const where: any = {}
    if (status) where.status = status

    const [orders, total] = await Promise.all([
      prisma.nfcOrder.findMany({
        where,
        include: { user: { select: { id: true, username: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.nfcOrder.count({ where }),
    ])

    res.json({
      success: true,
      data: orders,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    })
  } catch (err) {
    next(err)
  }
})

// POST /admin/nfc-orders — yeni sipariş oluştur
nfcOrdersRouter.post('/', async (req, res, next) => {
  try {
    const schema = z.object({
      userId: z.string().min(1),
      address: z.string().min(1).max(500),
      notes: z.string().max(1000).optional(),
    })

    const body = schema.safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Geçersiz veri.', body.error.issues)

    const user = await prisma.user.findUnique({ where: { id: body.data.userId } })
    if (!user) throw new AppError(404, 'Kullanıcı bulunamadı.')

    const order = await prisma.nfcOrder.create({
      data: {
        userId: body.data.userId,
        address: body.data.address,
        notes: body.data.notes,
      },
      include: { user: { select: { id: true, username: true, email: true } } },
    })

    res.status(201).json({ success: true, data: order })
  } catch (err) {
    next(err)
  }
})

// PUT /admin/nfc-orders/:id — güncelle
nfcOrdersRouter.put('/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['PENDING', 'PRODUCTION', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional(),
      trackingNumber: z.string().max(100).nullable().optional(),
      notes: z.string().max(1000).nullable().optional(),
    })

    const body = schema.safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Geçersiz veri.', body.error.issues)

    const order = await prisma.nfcOrder.findUnique({ where: { id: req.params.id } })
    if (!order) throw new AppError(404, 'Sipariş bulunamadı.')

    const updated = await prisma.nfcOrder.update({
      where: { id: req.params.id },
      data: body.data,
      include: { user: { select: { id: true, username: true, email: true } } },
    })

    // Sipariş onaylandı (Bekliyor → Üretimde): müşteriye e-posta.
    let customerNotified: boolean | undefined
    if (order.status === 'PENDING' && updated.status === 'PRODUCTION' && updated.user.email) {
      customerNotified = await sendOrderApprovedEmail(updated)
    }

    res.json({ success: true, data: updated, customerNotified })
  } catch (err) {
    next(err)
  }
})

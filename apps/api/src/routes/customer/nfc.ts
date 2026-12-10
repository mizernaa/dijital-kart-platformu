import { Router } from 'express'
import { z } from 'zod'
import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'
import { prisma } from '@dkp/database'
import { AppError } from '../../middleware/errorHandler'
import { sendEmail, escapeHtml, orderNotifyRecipients } from '../../utils/email'
import { processAndSaveImage } from '../../utils/imageProcessor'

export const nfcRouter = Router()

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const logoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new AppError(400, 'Logo için PNG, JPEG veya WebP yükleyebilirsin.'))
    }
    cb(null, true)
  },
})

// Yalnızca bu uç noktanın ürettiği baskı PNG'leri siparişe eklenebilir.
const DESIGN_LOGO_RE = /^\/uploads\/\d+-[a-z0-9]+\.png$/

// POST /customer/nfc/logo — kart tasarımı için logo (baskı kalitesinde PNG)
nfcRouter.post('/logo', logoUpload.single('logo'), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError(400, 'Logo dosyası gerekli.')
    const filename = await processAndSaveImage(req.file.buffer, req.file.mimetype, 'print')
    res.json({ success: true, data: { url: `/uploads/${filename}` } })
  } catch (err) {
    next(err)
  }
})

const optText = (max: number) =>
  z.string().trim().max(max).optional().transform(v => (v ? v : null))

// POST /customer/nfc — müşteri yeni NFC kart siparişi oluşturur
nfcRouter.post('/', async (req, res, next) => {
  try {
    const schema = z.object({
      cardModel: z.string().min(1).max(60),
      address: z.string().min(10, 'Lütfen tam bir teslimat adresi girin.').max(500),
      phone: z.string().trim().max(20).refine(v => v.replace(/D/g, '').length >= 10, 'Kargo için geçerli bir telefon numarası girin.'),
      notes: z.string().max(500).optional(),
      designLogoUrl: z.string().regex(DESIGN_LOGO_RE, 'Logo geçersiz, tekrar yükle.').optional().nullable(),
      designFirstName: optText(60),
      designLastName: optText(60),
      designTitle: optText(80),
    })
    const body = schema.safeParse(req.body)
    if (!body.success) {
      throw new AppError(400, body.error.issues[0]?.message || 'Geçersiz sipariş bilgisi.')
    }

    // Sipariş için e-posta doğrulanmış olmalı (bildirim ve teslimat iletişimi bu adresle).
    const buyer = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: { emailVerifiedAt: true } })
    if (!buyer?.emailVerifiedAt) {
      throw new AppError(403, "Sipariş verebilmek için önce e-posta adresini doğrulamalısın. Panelin üstündeki uyarıdan doğrulama bağlantısını yeniden isteyebilirsin.")
    }

    const order = await prisma.nfcOrder.create({
      data: {
        userId: req.user!.userId,
        cardModel: body.data.cardModel,
        address: body.data.address,
        phone: body.data.phone,
        notes: body.data.notes || null,
        designLogoUrl: body.data.designLogoUrl || null,
        designFirstName: body.data.designFirstName,
        designLastName: body.data.designLastName,
        designTitle: body.data.designTitle,
        status: 'PENDING',
      },
    })

    // Admin'lere panel bildirimi + e-posta
    const admins = await prisma.user.findMany({
      where: { role: { in: ['SUPER_ADMIN', 'SUPPORT'] } },
      select: { id: true, email: true },
    })
    const me = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { username: true, email: true },
    })
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map(a => ({
          userId: a.id,
          type: 'NEW_ORDER',
          message: `Yeni NFC kart siparişi: ${me?.username || ''} — ${body.data.cardModel}`,
        })),
      })
    }
    const recipients = orderNotifyRecipients(admins.map(a => a.email))
    if (recipients.length > 0) {
      // Logo varsa e-postaya ek olarak koy (baskıcıya doğrudan iletilebilsin).
      let attachments: { filename: string; content: Buffer }[] | undefined
      if (order.designLogoUrl) {
        try {
          const content = await fs.readFile(path.join(process.cwd(), 'uploads', path.basename(order.designLogoUrl)))
          attachments = [{ filename: `logo-${me?.username || 'musteri'}.png`, content }]
        } catch { /* dosya yoksa eksiz gönder */ }
      }
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
      const row = (label: string, value: string | null | undefined) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#666">${label}</td><td style="padding:4px 0"><strong>${value ? escapeHtml(value) : '—'}</strong></td></tr>`
      sendEmail({
        to: recipients,
        subject: `Yeni sipariş: ${body.data.cardModel} — ${me?.username || ''}`,
        html: `<p><strong>${escapeHtml(me?.username)}</strong> (${escapeHtml(me?.email)}) yeni bir NFC kart siparişi verdi.</p>
               <table style="border-collapse:collapse;font-size:14px">
                 ${row('Model', body.data.cardModel)}
                 ${row('Ad', order.designFirstName)}
                 ${row('Soyad', order.designLastName)}
                 ${row('Ünvan', order.designTitle)}
                 ${row('Logo', order.designLogoUrl ? 'Ekte' : null)}
                 ${row('Teslimat adresi', body.data.address)}
                 ${row('Telefon', body.data.phone)}
                 ${body.data.notes ? row('Not', body.data.notes) : ''}
               </table>
               <p><a href="${frontendUrl}/admin/orders">Siparişi panelde aç</a></p>`,
        attachments,
      })
    }

    res.status(201).json({ success: true, data: order })
  } catch (err) {
    next(err)
  }
})

// GET /customer/nfc — en son sipariş
nfcRouter.get('/', async (req, res, next) => {
  try {
    const order = await prisma.nfcOrder.findFirst({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ success: true, data: order })
  } catch (err) {
    next(err)
  }
})

// GET /customer/nfc/history — tüm sipariş geçmişi
nfcRouter.get('/history', async (req, res, next) => {
  try {
    const orders = await prisma.nfcOrder.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ success: true, data: orders })
  } catch (err) {
    next(err)
  }
})

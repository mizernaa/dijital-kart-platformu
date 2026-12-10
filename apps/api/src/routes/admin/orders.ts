import { Router } from 'express'
import { prisma } from '@dkp/database'
import { AppError } from '../../middleware/errorHandler'

// Eski tanıtım sitesi formundan gelen talepler (Order). Yeni siparişler NfcOrder'a
// panelden düşer; bu tablo yalnızca geçmiş kayıtları göstermek ve silmek için kaldı.
export const ordersRouter = Router()

// GET /admin/orders — eski web formu talepleri
ordersRouter.get('/', async (_req, res, next) => {
  try {
    const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } })
    res.json({ success: true, data: orders })
  } catch (err) { next(err) }
})

// DELETE /admin/orders/:id
ordersRouter.delete('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.order.findUnique({ where: { id: req.params.id } })
    if (!existing) throw new AppError(404, 'Talep bulunamadı.')
    await prisma.order.delete({ where: { id: req.params.id } })
    res.json({ success: true })
  } catch (err) { next(err) }
})

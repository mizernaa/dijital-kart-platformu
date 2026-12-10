import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { prisma } from '@dkp/database'
import { AppError } from '../../middleware/errorHandler'
import { claimCard } from '../../utils/cards'

export const cardsRouter = Router()

// GET /customer/cards — hesabıma bağlı kartlar
cardsRouter.get('/', async (req, res, next) => {
  try {
    const cards = await prisma.card.findMany({
      where: { userId: req.user!.userId },
      select: { id: true, code: true, status: true, activatedAt: true },
      orderBy: { activatedAt: 'desc' },
    })
    res.json({ success: true, data: cards })
  } catch (err) { next(err) }
})

// POST /customer/cards/claim — zaten hesabı olan kişi yeni kartını hesabına bağlar
cardsRouter.post('/claim', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }), async (req, res, next) => {
  try {
    const body = z.object({ code: z.string().min(1).max(32) }).safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Kart kodu gerekli.')
    const card = await prisma.$transaction(tx => claimCard(tx, body.data.code, req.user!.userId))
    res.json({ success: true, data: { code: card.code } })
  } catch (err) { next(err) }
})

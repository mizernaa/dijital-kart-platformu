import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { prisma } from '@dkp/database'
import { AppError } from '../../middleware/errorHandler'
import { normalizeCardCode, isValidCardCode } from '../../utils/cards'
import { isInternalRequest } from '../../utils/rateLimitSkip'
import { registerSchema, createSelfServiceUser } from '../../utils/selfRegister'

export const publicCardsRouter = Router()

// Etkinlikte herkes aynı Wi-Fi'den (tek IP) gelir; genel kayıt limiti (5/saat) burada yetmez.
// Kart kodu tahmin edilemez olduğu için daha geniş limit güvenli.
const activateLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false })
// /k/<kod> sayfası kartı sunucu tarafında sorgular; o iç istekler ortak kotaya girmesin.
const lookupLimiter = rateLimit({ windowMs: 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false, skip: isInternalRequest })

// GET /p/card/:code — kart okutulunca: bağlıysa profil adresi, değilse etkinleştirme bilgisi
publicCardsRouter.get('/:code', lookupLimiter, async (req, res, next) => {
  try {
    const code = normalizeCardCode(req.params.code)
    if (!isValidCardCode(code)) throw new AppError(404, 'Kart bulunamadı.')

    const card = await prisma.card.findUnique({
      where: { code },
      select: { status: true, user: { select: { profile: { select: { slug: true, isPublished: true } } } } },
    })
    if (!card) throw new AppError(404, 'Kart bulunamadı.')
    if (card.status === 'DISABLED') return res.json({ success: true, data: { status: 'DISABLED' } })

    const profile = card.user?.profile
    // Hesap silinmişse kart yeniden etkinleştirilebilir
    if (card.status === 'UNASSIGNED' || !profile) return res.json({ success: true, data: { status: 'UNASSIGNED', code } })

    res.json({ success: true, data: { status: 'ACTIVE', slug: profile.slug, isPublished: profile.isPublished } })
  } catch (err) { next(err) }
})

// POST /p/card/:code/activate — yeni hesap oluştur ve kartı ona bağla (tek işlem)
publicCardsRouter.post('/:code/activate', activateLimiter, async (req, res, next) => {
  try {
    const body = registerSchema.safeParse(req.body)
    if (!body.success) throw new AppError(400, body.error.issues[0].message)
    const data = await createSelfServiceUser(body.data, req.params.code)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
})

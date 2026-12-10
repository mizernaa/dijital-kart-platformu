import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { z } from 'zod'
import { prisma } from '@dkp/database'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt'
import { verifyToken } from '../middleware/auth'
import { AppError } from '../middleware/errorHandler'
import { sendEmail, escapeHtml } from '../utils/email'
import { registerSchema, createSelfServiceUser, createGoogleUser, issueSession, findUserIdByEmail } from '../utils/selfRegister'
import { sendVerificationEmail, consumeVerificationToken } from '../utils/emailVerification'
import { OAuth2Client } from 'google-auth-library'

export const authRouter = Router()

const googleClient = new OAuth2Client()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Çok fazla başarısız giriş. 15 dakika bekleyin.' },
})

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

// POST /auth/login
authRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const body = loginSchema.safeParse(req.body)
    if (!body.success) {
      throw new AppError(400, 'Kullanıcı adı ve şifre gerekli.')
    }

    const { username, password } = body.data

    const user = await prisma.user.findFirst({
      where: { OR: [{ username }, { email: username }] },
    })

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError(401, 'Kullanıcı adı veya şifre hatalı.')
    }

    if (user.status === 'PASSIVE' || user.status === 'SUSPENDED') {
      throw new AppError(403, 'Hesabınız aktif değil. Destek ile iletişime geçin.')
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role })
    const refreshToken = signRefreshToken({ userId: user.id, role: user.role })

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt },
    })

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    })

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          passwordChanged: user.passwordChanged,
          emailVerified: !!user.emailVerifiedAt,
        },
      },
    })
  } catch (err) {
    next(err)
  }
})

// POST /auth/refresh
authRouter.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) throw new AppError(400, 'Refresh token gerekli.')

    const payload = verifyRefreshToken(refreshToken)

    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    })
    if (!stored || stored.expiresAt < new Date() || stored.userId !== payload.userId) {
      throw new AppError(401, 'Geçersiz refresh token.')
    }

    // Rol ve hesap durumu token'dan değil veritabanından: pasife alınan ya da
    // yetkisi değişen kullanıcı eski token'la eski yetkiyi sürdüremez.
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, select: { role: true, status: true } })
    if (!user || user.status === 'PASSIVE' || user.status === 'SUSPENDED') {
      await prisma.refreshToken.deleteMany({ where: { userId: payload.userId } })
      throw new AppError(401, 'Oturum sona erdi.')
    }

    const accessToken = signAccessToken({ userId: payload.userId, role: user.role })
    res.json({ success: true, data: { accessToken } })
  } catch (err) {
    next(err)
  }
})

// POST /auth/logout
authRouter.post('/logout', verifyToken, async (req, res, next) => {
  try {
    const { refreshToken } = req.body
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } })
    }
    res.json({ success: true, message: 'Çıkış yapıldı.' })
  } catch (err) {
    next(err)
  }
})

// POST /auth/change-password (ilk giriş zorunlu şifre değiştirme)
authRouter.post('/change-password', verifyToken, async (req, res, next) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8, 'Şifre en az 8 karakter olmalı.'),
    })

    const body = schema.safeParse(req.body)
    if (!body.success) {
      throw new AppError(400, body.error.issues[0].message)
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } })
    if (!user) throw new AppError(404, 'Kullanıcı bulunamadı.')

    const match = await bcrypt.compare(body.data.currentPassword, user.passwordHash)
    if (!match) throw new AppError(400, 'Mevcut şifre hatalı.')

    const newHash = await bcrypt.hash(body.data.newPassword, 10)
    // Şifre değişince diğer cihazlardaki oturumlar kapanır; istek yapan cihazın
    // refresh token'ı (gönderildiyse) korunur.
    const keep = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : undefined
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash, passwordChanged: true },
      }),
      prisma.refreshToken.deleteMany({
        where: { userId: user.id, ...(keep ? { NOT: { token: keep } } : {}) },
      }),
    ])

    res.json({ success: true, message: 'Şifre güncellendi.' })
  } catch (err) {
    next(err)
  }
})

// POST /auth/register — self-service kayıt
authRouter.post('/register', rateLimit({ windowMs: 60 * 60 * 1000, max: 5 }), async (req, res, next) => {
  try {
    const body = registerSchema.safeParse(req.body)
    if (!body.success) throw new AppError(400, body.error.issues[0].message)
    const data = await createSelfServiceUser(body.data)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
})

// POST /auth/google — "Google ile devam et". Tarayıcıdaki Google düğmesinin verdiği
// kimlik belgesi (ID token) Google'ın anahtarlarıyla doğrulanır; e-posta Google'da
// doğrulanmış olmalı. Varsa aynı e-postalı hesaba bağlanır, yoksa yeni hesap açılır.
authRouter.post('/google', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }), async (req, res, next) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID
    if (!clientId) throw new AppError(503, 'Google ile giriş şu an kullanılamıyor.')

    const body = z.object({
      credential: z.string().min(20).max(4096),
      card: z.string().regex(/^[A-Za-z0-9-]{4,32}$/).optional(),
    }).safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Geçersiz Google girişi.')

    let payload
    try {
      const ticket = await googleClient.verifyIdToken({ idToken: body.data.credential, audience: clientId })
      payload = ticket.getPayload()
    } catch {
      throw new AppError(401, 'Google doğrulaması başarısız oldu. Lütfen tekrar dene.')
    }
    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new AppError(401, 'Google hesabının e-postası doğrulanmamış.')
    }
    const googleId = payload.sub
    const email = payload.email.trim()

    // Önce Google kimliğiyle, yoksa e-postayla (büyük/küçük harf duyarsız, joker YOK) eşleştir.
    let user = await prisma.user.findUnique({ where: { googleId } })
    if (!user) {
      const id = await findUserIdByEmail(email)
      if (id) user = await prisma.user.findUnique({ where: { id } })
    }

    if (!user) {
      const name = (payload.name || email.split('@')[0]).slice(0, 100)
      const data = await createGoogleUser({ email, name, googleId }, body.data.card?.toUpperCase())
      res.status(201).json({ success: true, data: { ...data, created: true } })
      return
    }

    // Yönetici hesapları yalnızca şifreyle girer (Google bağlantısı saldırı yüzeyini büyütmesin).
    if (user.role !== 'CUSTOMER') {
      throw new AppError(403, 'Yönetici hesapları Google ile giriş yapamaz. Kullanıcı adı ve şifrenle giriş yap.')
    }
    if (user.status === 'PASSIVE' || user.status === 'SUSPENDED') {
      throw new AppError(403, 'Hesabınız aktif değil. Destek ile iletişime geçin.')
    }
    if (user.googleId && user.googleId !== googleId) {
      throw new AppError(409, 'Bu e-posta başka bir Google hesabına bağlı.')
    }

    // Doğrulanmamış hesap: şifreyi e-postanın sahibi olduğu kanıtlanmamış biri belirlemiş
    // olabilir (başkasının adresiyle önceden kayıt). Gerçek sahip Google ile geldiğinde o
    // şifre ve açık oturumlar geçersiz olur; sahiplik artık Google ile kanıtlandı.
    const takeover = !user.emailVerifiedAt
    if (takeover) {
      await prisma.refreshToken.deleteMany({ where: { userId: user.id } })
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        googleId,
        emailVerifiedAt: user.emailVerifiedAt ?? new Date(), // Google e-postayı doğruladı
        lastLoginAt: new Date(),
        ...(takeover ? { passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10) } : {}),
      },
    })
    // Google ile giren kişi mevcut şifresini bilmeyebilir; zorunlu şifre değiştirme
    // ekranına (mevcut şifre ister) düşmesin. Şifre gerekirse "Şifremi unuttum" var.
    const data = await issueSession(updated, { passwordChanged: true })
    res.json({ success: true, data: { ...data, created: false } })
  } catch (err) { next(err) }
})

// GET /auth/me — panel üst bandı için hesap durumu
authRouter.get('/me', verifyToken, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, username: true, email: true, role: true, emailVerifiedAt: true },
    })
    if (!user) throw new AppError(404, 'Kullanıcı bulunamadı.')
    const { emailVerifiedAt, ...rest } = user
    res.json({ success: true, data: { ...rest, emailVerified: !!emailVerifiedAt } })
  } catch (err) { next(err) }
})

// POST /auth/verify-email — e-postadaki bağlantıyla doğrulama (oturum gerekmez)
authRouter.post('/verify-email', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }), async (req, res, next) => {
  try {
    const body = z.object({ token: z.string().min(32).max(128) }).safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Geçersiz doğrulama bağlantısı.')
    const ok = await consumeVerificationToken(body.data.token)
    if (!ok) throw new AppError(400, 'Bağlantı geçersiz ya da süresi dolmuş. Panelden yeni bağlantı isteyebilirsin.')
    res.json({ success: true, message: 'E-posta adresin doğrulandı.' })
  } catch (err) { next(err) }
})

// POST /auth/resend-verification — doğrulama e-postasını yeniden gönder
authRouter.post('/resend-verification', verifyToken, rateLimit({ windowMs: 60 * 60 * 1000, max: 3 }), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, username: true, emailVerifiedAt: true },
    })
    if (!user) throw new AppError(404, 'Kullanıcı bulunamadı.')
    if (user.emailVerifiedAt) {
      res.json({ success: true, data: { alreadyVerified: true }, message: 'E-posta adresin zaten doğrulanmış.' })
      return
    }
    const sent = await sendVerificationEmail(user)
    if (!sent) throw new AppError(503, 'E-posta şu an gönderilemedi. Biraz sonra tekrar dene.')
    res.json({ success: true, message: `Doğrulama bağlantısı ${user.email} adresine gönderildi.` })
  } catch (err) { next(err) }
})

// POST /auth/forgot-password — sıfırlama linki gönder
// Kullanıcı var/yok ayrımı sızdırılmaz (enumeration önlemi): her durumda success.
authRouter.post('/forgot-password', rateLimit({ windowMs: 60 * 60 * 1000, max: 5 }), async (req, res, next) => {
  try {
    const body = z.object({ email: z.string().email() }).safeParse(req.body)
    if (!body.success) throw new AppError(400, 'Geçerli bir e-posta girin.')

    const user = await prisma.user.findFirst({ where: { email: body.data.email } })
    if (user) {
      const token = crypto.randomBytes(32).toString('hex')
      await prisma.passwordResetToken.create({
        data: { token, userId: user.id, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
      })
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
      sendEmail({
        to: user.email,
        subject: 'Q·Kart şifre sıfırlama',
        html: `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px">
          <h2 style="color:#1e293b">Şifreni sıfırla</h2>
          <p style="color:#475569">Merhaba ${escapeHtml(user.username)}, hesabın için şifre sıfırlama talebi aldık. Aşağıdaki bağlantı <strong>1 saat</strong> geçerlidir.</p>
          <a href="${frontendUrl}/reset-password?token=${token}" style="display:inline-block;margin:14px 0;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;font-weight:600">Yeni Şifre Belirle</a>
          <p style="color:#94a3b8;font-size:13px">Bu talebi sen yapmadıysan bu e-postayı yok sayabilirsin; şifren değişmez.</p>
        </div>`,
      })
    }
    res.json({ success: true, message: 'E-posta kayıtlıysa sıfırlama bağlantısı gönderildi.' })
  } catch (err) { next(err) }
})

// POST /auth/reset-password — token ile yeni şifre belirle
authRouter.post('/reset-password', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }), async (req, res, next) => {
  try {
    const body = z.object({
      token: z.string().min(32).max(128),
      password: z.string().min(8, 'Şifre en az 8 karakter olmalı.'),
    }).safeParse(req.body)
    if (!body.success) throw new AppError(400, body.error.issues[0].message)

    const reset = await prisma.passwordResetToken.findUnique({ where: { token: body.data.token } })
    if (!reset || reset.usedAt || reset.expiresAt < new Date()) {
      throw new AppError(400, 'Bağlantı geçersiz veya süresi dolmuş. Yeni bir sıfırlama isteyin.')
    }

    const passwordHash = await bcrypt.hash(body.data.password, 10)
    await prisma.$transaction([
      prisma.user.update({ where: { id: reset.userId }, data: { passwordHash, passwordChanged: true } }),
      prisma.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
      // Tüm oturumları sonlandır — eski refresh token'lar geçersiz
      prisma.refreshToken.deleteMany({ where: { userId: reset.userId } }),
    ])

    res.json({ success: true, message: 'Şifren güncellendi. Yeni şifrenle giriş yapabilirsin.' })
  } catch (err) { next(err) }
})

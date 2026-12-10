import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { z } from 'zod'
import { prisma, type UserRole } from '@dkp/database'
import { AppError } from '../middleware/errorHandler'
import { signAccessToken, signRefreshToken } from './jwt'
import { assertCardClaimable, claimCard } from './cards'
import { sendVerificationEmail } from './emailVerification'

// Hem /auth/register hem kart etkinleştirme aynı kuralları kullanır
export const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Sadece harf, rakam ve _ kullanılabilir.'),
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100),
})
export type RegisterInput = z.infer<typeof registerSchema>

type SessionUser = {
  id: string
  username: string
  role: UserRole
  passwordChanged: boolean
  emailVerifiedAt: Date | null
}

/** Oturum anahtarlarını üretir, refresh token'ı kaydeder; giriş yanıtının `data` kısmını döner. */
export async function issueSession(user: SessionUser, opts: { passwordChanged?: boolean } = {}) {
  const accessToken = signAccessToken({ userId: user.id, role: user.role })
  const refreshToken = signRefreshToken({ userId: user.id, role: user.role })
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  })
  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      passwordChanged: opts.passwordChanged ?? user.passwordChanged,
      emailVerified: !!user.emailVerifiedAt,
    },
  }
}

/**
 * FREE paketle müşteri hesabı + yayınlanmış profil oluşturur.
 * cardCode verilirse kart aynı işlemde (transaction) hesaba bağlanır: kart bağlanamazsa hesap da oluşmaz.
 */
async function createAccount(
  data: { username: string; email: string; passwordHash: string; name: string; googleId?: string; emailVerifiedAt?: Date },
  cardCode?: string
) {
  const freePkg = await prisma.package.findFirst({ where: { name: 'FREE' } })
  if (!freePkg) throw new AppError(500, 'Paket bulunamadı.')

  return prisma.$transaction(async tx => {
    const u = await tx.user.create({
      data: {
        username: data.username,
        email: data.email,
        passwordHash: data.passwordHash,
        passwordChanged: true,
        googleId: data.googleId,
        emailVerifiedAt: data.emailVerifiedAt,
        packageId: freePkg.id,
        profile: { create: { slug: data.username, displayName: data.name, isPublished: true } },
      },
    })
    if (cardCode) await claimCard(tx, cardCode, u.id)
    return u
  })
}

// Büyük/küçük harf duyarsız TAM eşleşme. Prisma'nın mode:'insensitive' seçeneği ILIKE
// kullanır ve "_" / "%" karakterlerini joker sayar (a_b@x.com, axb@x.com'u bulurdu) —
// hesap eşleştirmede bu, yanlış hesaba giriş demek. Bu yüzden lower() = lower().
export async function findUserIdByEmail(email: string): Promise<string | null> {
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User" WHERE lower("email") = lower(${email.trim()}) LIMIT 1`
  return rows[0]?.id ?? null
}
async function usernameTaken(username: string): Promise<boolean> {
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User" WHERE lower("username") = lower(${username}) LIMIT 1`
  return rows.length > 0
}

/** E-posta + şifreyle kayıt. Hesap hemen açılır; doğrulama bağlantısı e-postayla gider. */
export async function createSelfServiceUser(input: RegisterInput, cardCode?: string) {
  if ((await usernameTaken(input.username)) || (await findUserIdByEmail(input.email))) {
    throw new AppError(409, 'Bu kullanıcı adı veya e-posta zaten kullanımda.')
  }

  // Kart sorunluysa (iptal, başkasına bağlı) şifre hash'lemeden önce hemen söyle
  if (cardCode) await assertCardClaimable(prisma, cardCode)

  const passwordHash = await bcrypt.hash(input.password, 10)
  const user = await createAccount(
    { username: input.username, email: input.email.trim(), passwordHash, name: input.name },
    cardCode
  )

  // Gönderim isteği bekletmesin; başarısızlık kayıt işlemini bozmaz (panelden tekrar istenebilir).
  sendVerificationEmail(user).catch(err => console.error('[dogrulama] gönderilemedi:', err?.message || err))

  return issueSession(user)
}

/** E-postanın yerel kısmından benzersiz, URL'ye uygun bir kullanıcı adı üretir. */
async function uniqueUsername(email: string) {
  let base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20)
  if (base.length < 3) base = (base + 'kart').slice(0, 20)
  for (let i = 0; i < 6; i++) {
    const candidate = i === 0 ? base : `${base}${crypto.randomInt(1000, 9999)}`
    const taken = await usernameTaken(candidate)
    const slugTaken = await prisma.profile.findFirst({ where: { slug: candidate }, select: { id: true } })
    if (!taken && !slugTaken) return candidate
  }
  throw new AppError(500, 'Kullanıcı adı oluşturulamadı, lütfen tekrar dene.')
}

/**
 * Google ile ilk kez gelen kişi için hesap açar. E-posta Google tarafından doğrulandığı
 * için hesap doğrulanmış başlar. Şifre rastgeledir; istenirse "Şifremi unuttum" ile belirlenir.
 */
export async function createGoogleUser(
  g: { email: string; name: string; googleId: string },
  cardCode?: string
) {
  if (cardCode) await assertCardClaimable(prisma, cardCode)
  const username = await uniqueUsername(g.email)
  const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10)
  const user = await createAccount(
    { username, email: g.email, passwordHash, name: g.name, googleId: g.googleId, emailVerifiedAt: new Date() },
    cardCode
  )
  return issueSession(user)
}

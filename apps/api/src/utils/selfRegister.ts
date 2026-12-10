import bcrypt from 'bcrypt'
import { z } from 'zod'
import { prisma } from '@dkp/database'
import { AppError } from '../middleware/errorHandler'
import { signAccessToken, signRefreshToken } from './jwt'
import { assertCardClaimable, claimCard } from './cards'

// Hem /auth/register hem kart etkinleştirme aynı kuralları kullanır
export const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Sadece harf, rakam ve _ kullanılabilir.'),
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100),
})
export type RegisterInput = z.infer<typeof registerSchema>

/**
 * FREE paketle müşteri hesabı + yayınlanmış profil oluşturur, oturum anahtarlarını döner.
 * cardCode verilirse kart aynı işlemde (transaction) hesaba bağlanır: kart bağlanamazsa hesap da oluşmaz.
 */
export async function createSelfServiceUser(input: RegisterInput, cardCode?: string) {
  const exists = await prisma.user.findFirst({
    where: { OR: [{ username: input.username }, { email: input.email }] },
  })
  if (exists) throw new AppError(409, 'Bu kullanıcı adı veya e-posta zaten kullanımda.')

  const freePkg = await prisma.package.findFirst({ where: { name: 'FREE' } })
  if (!freePkg) throw new AppError(500, 'Paket bulunamadı.')

  // Kart sorunluysa (iptal, başkasına bağlı) şifre hash'lemeden önce hemen söyle
  if (cardCode) await assertCardClaimable(prisma, cardCode)

  const passwordHash = await bcrypt.hash(input.password, 10)
  const user = await prisma.$transaction(async tx => {
    const u = await tx.user.create({
      data: {
        username: input.username,
        email: input.email,
        passwordHash,
        passwordChanged: true,
        packageId: freePkg.id,
        profile: { create: { slug: input.username, displayName: input.name, isPublished: true } },
      },
    })
    if (cardCode) await claimCard(tx, cardCode, u.id)
    return u
  })

  const accessToken = signAccessToken({ userId: user.id, role: user.role })
  const refreshToken = signRefreshToken({ userId: user.id, role: user.role })
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  })

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, username: user.username, role: user.role, passwordChanged: true },
  }
}

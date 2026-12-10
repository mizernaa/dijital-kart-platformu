import crypto from 'crypto'
import { prisma } from '@dkp/database'
import { sendEmail, escapeHtml } from './email'

const TTL_MS = 24 * 60 * 60 * 1000

/**
 * Yeni doğrulama bağlantısı üretir ve e-postayla yollar. Önceki kullanılmamış
 * bağlantılar geçersiz olur (yalnızca en son gönderilen çalışır).
 * @returns e-posta gönderildiyse true (RESEND ayarlı değilse false)
 */
export async function sendVerificationEmail(user: { id: string; email: string; username: string }) {
  const token = crypto.randomBytes(32).toString('hex')
  await prisma.$transaction([
    prisma.emailVerificationToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
    prisma.emailVerificationToken.create({
      data: { token, userId: user.id, expiresAt: new Date(Date.now() + TTL_MS) },
    }),
  ])

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
  return sendEmail({
    to: user.email,
    subject: 'Q-Kart: e-posta adresini doğrula',
    html: `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px">
      <h2 style="color:#1B1D21">E-posta adresini doğrula</h2>
      <p style="color:#5E646D">Merhaba ${escapeHtml(user.username)}, Q-Kart hesabını açtığın için teşekkürler. Bu adresin sana ait olduğunu doğrulamak için aşağıdaki düğmeye tıkla. Bağlantı <strong>24 saat</strong> geçerlidir.</p>
      <a href="${frontendUrl}/verify-email?token=${token}" style="display:inline-block;margin:14px 0;padding:12px 24px;background:#1B1D21;color:#fff;text-decoration:none;border-radius:8px;font-weight:600">E-postamı doğrula</a>
      <p style="color:#94a3b8;font-size:13px">Bu hesabı sen açmadıysan bu e-postayı yok sayabilirsin.</p>
    </div>`,
  })
}

/** Bağlantıdaki token'ı kullanır; geçerliyse hesabı doğrulanmış yapar. */
export async function consumeVerificationToken(token: string): Promise<boolean> {
  const row = await prisma.emailVerificationToken.findUnique({ where: { token } })
  if (!row) return false
  if (row.usedAt) {
    // Bağlantıya ikinci kez tıklandı: hesap doğrulanmışsa hata gösterme.
    const u = await prisma.user.findUnique({ where: { id: row.userId }, select: { emailVerifiedAt: true } })
    return !!u?.emailVerifiedAt
  }
  if (row.expiresAt < new Date()) return false
  await prisma.$transaction([
    prisma.emailVerificationToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    prisma.user.update({ where: { id: row.userId }, data: { emailVerifiedAt: new Date() } }),
  ])
  return true
}

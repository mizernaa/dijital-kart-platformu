import crypto from 'crypto'
import type { Prisma } from '@prisma/client'
import { AppError } from '../middleware/errorHandler'

// Kart kodu alfabesi: büyük harf + rakam, birbirine karışanlar (0/O, 1/I/L) çıkarıldı.
// 31 karakter ^ 8 ≈ 850 milyar olasılık → okutulmamış bir kartın kodunu tahmin etmek pratikte imkânsız.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CARD_CODE_LENGTH = 8

export function generateCardCode(): string {
  let code = ''
  for (let i = 0; i < CARD_CODE_LENGTH; i++) code += ALPHABET[crypto.randomInt(ALPHABET.length)]
  return code
}

// Elle yazılan kodları da kabul et: küçük harf, boşluk, tire
export function normalizeCardCode(raw: string): string {
  return String(raw || '').toUpperCase().replace(/[\s-]/g, '').slice(0, 32)
}

export function isValidCardCode(code: string): boolean {
  return code.length === CARD_CODE_LENGTH && [...code].every(c => ALPHABET.includes(c))
}

type Tx = Prisma.TransactionClient

/**
 * Kartı bir kullanıcıya bağlar. Aynı anda iki kişi aynı kartı etkinleştirmeye çalışırsa
 * koşullu güncelleme sayesinde yalnızca biri kazanır.
 */
export async function claimCard(tx: Tx, rawCode: string, userId: string) {
  const code = normalizeCardCode(rawCode)
  if (!isValidCardCode(code)) throw new AppError(400, 'Kart kodu geçersiz.')

  const card = await tx.card.findUnique({ where: { code } })
  if (!card) throw new AppError(404, 'Kart bulunamadı.')
  if (card.status === 'DISABLED') throw new AppError(410, 'Bu kart iptal edilmiş.')
  if (card.status === 'ACTIVE' && card.userId) {
    if (card.userId === userId) return card
    throw new AppError(409, 'Bu kart zaten başka bir hesaba bağlı.')
  }

  const res = await tx.card.updateMany({
    where: { id: card.id, OR: [{ status: 'UNASSIGNED' }, { status: 'ACTIVE', userId: null }] },
    data: { status: 'ACTIVE', userId, activatedAt: new Date() },
  })
  if (res.count !== 1) throw new AppError(409, 'Bu kart az önce başka bir hesaba bağlandı.')
  return { ...card, status: 'ACTIVE' as const, userId }
}

/** Kartın bağlanabilir olup olmadığını, hesap oluşturmadan önce kontrol eder. */
export async function assertCardClaimable(tx: Tx, rawCode: string) {
  const code = normalizeCardCode(rawCode)
  if (!isValidCardCode(code)) throw new AppError(400, 'Kart kodu geçersiz.')
  const card = await tx.card.findUnique({ where: { code } })
  if (!card) throw new AppError(404, 'Kart bulunamadı.')
  if (card.status === 'DISABLED') throw new AppError(410, 'Bu kart iptal edilmiş.')
  if (card.status === 'ACTIVE' && card.userId) throw new AppError(409, 'Bu kart zaten etkinleştirilmiş.')
  return card
}

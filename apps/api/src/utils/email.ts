import type { Resend } from 'resend'

let cachedResend: Resend | null = null

/** RESEND_API_KEY gerçek bir anahtarla ayarlanmış mı? */
export function isEmailEnabled(): boolean {
  return !!process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== 're_placeholder'
}

async function getResend(): Promise<Resend | null> {
  if (!isEmailEnabled()) return null
  if (!cachedResend) {
    const { Resend } = await import('resend')
    cachedResend = new Resend(process.env.RESEND_API_KEY!)
  }
  return cachedResend
}

/** Kullanıcı girdisini e-posta HTML'ine gömmeden önce kaçışla (HTML injection önlemi) */
export function escapeHtml(s: string | null | undefined): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface SendEmailOptions {
  to: string | string[]
  subject: string
  html: string
  attachments?: { filename: string; content: Buffer }[]
}

/**
 * Sipariş bildirimlerinin gideceği adresler. ORDER_NOTIFY_EMAIL (virgülle
 * ayrılmış) ayarlıysa yalnızca onlar; değilse yönetici hesaplarının e-postaları.
 */
export function orderNotifyRecipients(adminEmails: (string | null | undefined)[]): string[] {
  const fromEnv = (process.env.ORDER_NOTIFY_EMAIL || '')
    .split(',')
    .map(s => s.trim())
    .filter(s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
  if (fromEnv.length) return fromEnv
  return adminEmails.filter(Boolean) as string[]
}

/**
 * E-posta gönderir.
 * - RESEND_API_KEY ayarlı değilse sessizce no-op döner (false).
 * - Gönderim hatası fırlatmaz; loglar ve yutar — istek akışını bloklamaz.
 * @returns gönderim denendi ve başarılıysa true, atlandı/başarısızsa false
 */
export async function sendEmail(opts: SendEmailOptions): Promise<boolean> {
  try {
    const resend = await getResend()
    if (!resend) return false
    // Resend v6 hata fırlatmaz; { data, error } döner — error'u ayrıca kontrol et.
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Q-Kart <noreply@qansvizit.com>',
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      ...(opts.attachments?.length ? { attachments: opts.attachments } : {}),
    })
    if (error) {
      console.error('[email] Gönderim reddedildi:', error.message || error)
      return false
    }
    return true
  } catch (err: any) {
    console.error('[email] Gönderim hatası:', err?.message || err)
    return false
  }
}

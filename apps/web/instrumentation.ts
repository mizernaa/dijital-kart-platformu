import type { Instrumentation } from 'next'

// Sunucu tarafı hata izleme (Sentry). DSN yoksa hiçbir şey yüklenmez.
// KVKK: IP/çerez gönderilmez, performans izleme kapalı — yalnızca hatalar.
const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN

export async function register() {
  if (!DSN) return
  const Sentry = await import('@sentry/nextjs')
  Sentry.init({
    dsn: DSN,
    environment: process.env.NODE_ENV,
    // KVKK: kişisel veri toplanmaz — istek gövdesi (şifreler!), çerez, başlık, sorgu
    // parametresi, kullanıcı/IP ve veritabanı verisi kapalı. Yalnızca hata + yığın izi.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
    },
    tracesSampleRate: 0,
    initialScope: { tags: { app: 'panel' } },
  })
}

export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!DSN) return
  const Sentry = await import('@sentry/nextjs')
  Sentry.captureRequestError(...args)
}

import * as Sentry from '@sentry/node'

/**
 * Hata izleme. SENTRY_DSN tanımlı değilse hiçbir şey yapmaz (yerel geliştirme).
 * Express'ten ÖNCE import edilmeli (index.ts'de dotenv'den hemen sonra).
 * KVKK: IP, çerez, istek gövdesi gönderilmez (dataCollection kapalı); yalnızca
 * hata ve yığın izi. Performans izleme kapalı — sadece hatalar.
 */
export const sentryEnabled = !!process.env.SENTRY_DSN

if (sentryEnabled) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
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
    initialScope: { tags: { app: 'api' } },
  })
}

export { Sentry }

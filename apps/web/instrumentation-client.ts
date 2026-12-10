// Tarayıcı tarafı hata izleme (Sentry). DSN yoksa kütüphane hiç indirilmez;
// varsa sayfa açıldıktan sonra ayrı parça olarak yüklenir (ilk açılışı yavaşlatmaz).
const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN

if (DSN) {
  import('@sentry/nextjs').then(Sentry => {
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
  })
}

export {}

import 'dotenv/config'
import './instrument' // Sentry: express'ten önce yüklenmeli
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import { rateLimit } from 'express-rate-limit'
import path from 'path'
import { isInternalRequest } from './utils/rateLimitSkip'
import { z } from 'zod'

// Doğrulama hata mesajları kullanıcıya gider — Türkçe olsun.
z.config(z.locales.tr())

import { authRouter } from './routes/auth'
import { adminRouter } from './routes/admin'
import { customerRouter } from './routes/customer'
import { publicRouter } from './routes/public'
import { healthRouter } from './routes/health'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'
import { scheduleWeeklyReport } from './jobs/weeklyReport'

const app = express()
// Nginx reverse proxy arkasındayız: gerçek ziyaretçi IP'si X-Forwarded-For'dan
// alınmalı; yoksa rate limit'ler herkesi tek IP (127.0.0.1) olarak sayar.
app.set('trust proxy', 1)
const PORT = process.env.API_PORT || 3001

// CORS origin listesi — production + development fallback
const allowedOrigins = [
  process.env.FRONTEND_URL,
  process.env.PUBLIC_SITE_URL,
].filter(Boolean) as string[]

if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.push('http://localhost:3000', 'http://localhost:3002')
}

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
}))
app.use(compression())
app.use(cors({
  // Production'da origin env'leri tanımsızsa '*'a düşme — cross-origin kapalı kalır (fail-closed).
  origin: allowedOrigins.length > 0 ? allowedOrigins : (process.env.NODE_ENV === 'production' ? false : '*'),
  credentials: true,
}))
// En büyük meşru JSON gövdesi socialData (~120KB); görseller multipart ile gelir.
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))

// Statik dosyalar (upload edilen görseller)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

// Genel rate limit
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isInternalRequest, // public-site'ın sunucu içi istekleri (bkz. utils/rateLimitSkip)
})
app.use(generalLimiter)

// Routes
app.use('/health', healthRouter)
app.use('/auth', authRouter)
app.use('/admin', adminRouter)
app.use('/customer', customerRouter)
app.use('/p', publicRouter)

app.use(notFoundHandler)
app.use(errorHandler)

// Production: HOST=127.0.0.1 (yalnızca Nginx erişir). Geliştirmede tüm arayüzler
// dinlenir (mobil uygulama telefondan LAN IP ile bağlanır).
const HOST = process.env.HOST || '0.0.0.0'
app.listen(Number(PORT), HOST, () => {
  console.log(`API sunucu çalışıyor: http://${HOST}:${PORT}`)
  scheduleWeeklyReport()
})

export default app

import { Request, Response, NextFunction } from 'express'
import { MulterError } from 'multer'
import { Sentry, sentryEnabled } from '../instrument'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: Record<string, string> | unknown[]
  ) {
    super(message)
    this.name = 'AppError'
  }
}

// body-parser hataları `type` alanı taşır (JSON bozuk, gövde çok büyük vb.)
type BodyParserError = Error & { type?: string; status?: number }

function send(res: Response, status: number, message: string, errors?: unknown) {
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) })
}

/** Tanımsız rotalar: HTML "Cannot GET" yerine JSON 404 */
export function notFoundHandler(_req: Request, res: Response): void {
  send(res, 404, 'İstenen adres bulunamadı.')
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    send(res, err.statusCode, err.message, err.errors)
    return
  }

  // Dosya yükleme hataları — kullanıcı hatası, 500 değil
  if (err instanceof MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      send(res, 413, 'Dosya çok büyük. En fazla 10 MB yükleyebilirsin.')
    } else {
      send(res, 400, 'Dosya yüklenemedi. Lütfen tek bir görsel seç.')
    }
    return
  }

  // İstek gövdesi hataları
  const bp = err as BodyParserError
  if (bp.type === 'entity.parse.failed') {
    send(res, 400, 'Geçersiz istek verisi (JSON okunamadı).')
    return
  }
  if (bp.type === 'entity.too.large') {
    send(res, 413, 'Gönderilen veri çok büyük.')
    return
  }

  // Yalnızca beklenmeyen hatalar Sentry'ye gider (kullanıcı hataları yukarıda döndü).
  if (sentryEnabled) Sentry.captureException(err, { tags: { route: `${req.method} ${req.route?.path ?? req.path}` } })
  console.error(err)
  send(res, 500, 'Sunucu hatası oluştu.')
}

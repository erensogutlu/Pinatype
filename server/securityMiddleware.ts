import { Request, Response, NextFunction } from 'express';

/**
 * Pinatype Ön Muhasebe - Sunucu Güvenlik Katmanı
 * OWASP Top 10 Güvenlik Standartları ve DoS/Enjeksiyon Koruması
 */

// 1. HTTP Güvenlik Başlıkları Middleware
export function guvenlikBasliklari(req: Request, res: Response, next: NextFunction) {
  // Sunucu parmak izini gizle
  res.removeHeader('X-Powered-By');

  // MIME type sniffing engelle
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Clickjacking koruması
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  // Tarayıcı içi XSS filtresi
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Referrer politikasını sınırla
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // HTTPS zorunluluğu (HSTS)
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Arama motorlarının indekslemesini HTTP düzeyinde de tamamen engelle
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');

  next();
}

// 2. Kayan Pencere (Sliding Window) API Hız Sınırlayıcı (Rate Limiter)
interface RateLimitKaydi {
  istekSayisi: number;
  sonIstekZamani: number;
}

const rateLimitHafizasi = new Map<string, RateLimitKaydi>();
const PENCERE_SURESI_MS = 60 * 1000; // 1 Dakika
const MAKSIMUM_ISTEK = 120; // Dakikada maks 120 istek (finansal işlemler için güvenli ve geniş)

// Düzenli hafıza temizliği
setInterval(() => {
  const simdi = Date.now();
  for (const [ip, kayit] of rateLimitHafizasi.entries()) {
    if (simdi - kayit.sonIstekZamani > PENCERE_SURESI_MS) {
      rateLimitHafizasi.delete(ip);
    }
  }
}, PENCERE_SURESI_MS);

export function apiHizSinirlayici(req: Request, res: Response, next: NextFunction) {
  // Test ortamında hız sınırlayıcıyı pas geç
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const istemciIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const simdi = Date.now();
  const kayit = rateLimitHafizasi.get(istemciIp);

  if (!kayit || simdi - kayit.sonIstekZamani > PENCERE_SURESI_MS) {
    rateLimitHafizasi.set(istemciIp, { istekSayisi: 1, sonIstekZamani: simdi });
    res.setHeader('X-RateLimit-Limit', MAKSIMUM_ISTEK);
    res.setHeader('X-RateLimit-Remaining', MAKSIMUM_ISTEK - 1);
    return next();
  }

  kayit.istekSayisi += 1;
  const kalan = Math.max(0, MAKSIMUM_ISTEK - kayit.istekSayisi);

  res.setHeader('X-RateLimit-Limit', MAKSIMUM_ISTEK);
  res.setHeader('X-RateLimit-Remaining', kalan);

  if (kayit.istekSayisi > MAKSIMUM_ISTEK) {
    const retryAfter = Math.ceil((PENCERE_SURESI_MS - (simdi - kayit.sonIstekZamani)) / 1000);
    res.setHeader('Retry-After', retryAfter);
    res.status(429).json({
      hata: 'Çok fazla istek gönderildi. Lütfen bir süre sonra tekrar deneyiniz.',
      retryAfterSaniye: retryAfter
    });
    return;
  }

  next();
}

// 3. Girdi Sanitizasyonu ve Prototype Pollution Kalkanı
function nesneSanitizeEt(deger: any): any {
  if (deger === null || deger === undefined) return deger;

  if (typeof deger === 'string') {
    // Null byte injection engelle
    let temiz = deger.replace(/\0/g, '');
    // Zararlı script etiketlerini nötralize et
    temiz = temiz.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    temiz = temiz.replace(/javascript\s*:/gi, '');
    return temiz;
  }

  if (Array.isArray(deger)) {
    return deger.map(item => nesneSanitizeEt(item));
  }

  if (typeof deger === 'object') {
    const temizNesne: Record<string, any> = {};
    for (const anahtar of Object.keys(deger)) {
      // Prototype pollution koruması
      if (anahtar === '__proto__' || anahtar === 'constructor' || anahtar === 'prototype') {
        continue;
      }
      temizNesne[anahtar] = nesneSanitizeEt(deger[anahtar]);
    }
    return temizNesne;
  }

  return deger;
}

export function girdiSanitizasyonu(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = nesneSanitizeEt(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = nesneSanitizeEt(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = nesneSanitizeEt(req.params);
  }
  next();
}

// 4. Güvenli Hata Yakalayıcı (Safe Error Handler)
export function guvenliHataYonetici(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error('[GÜVENLİK GÜNLÜĞÜ] Beklenmeyen Sunucu Hatası:', err?.message || err);
  
  if (res.headersSent) {
    return;
  }

  res.status(500).json({
    hata: 'İşlem sırasında bir sunucu hatası oluştu. Mali kayıtlar koruma altındadır.',
    hataKodu: 'INTERNAL_SECURITY_ERROR'
  });
}

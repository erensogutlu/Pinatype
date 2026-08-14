import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app, veritabaniSifirla } from '../index';

describe('Sunucu Güvenlik & OWASP Katmanı Testleri (server/securityMiddleware.ts)', () => {
  beforeEach(() => {
    veritabaniSifirla();
  });

  it('1. HTTP Güvenlik Başlıklarını (OWASP Security Headers) eksiksiz döndürmeli', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-xss-protection']).toBe('1; mode=block');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers['strict-transport-security']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined(); // Sunucu parmak izi gizlenmeli
  });

  it('2. POST isteklerinde zararlı script etiketlerini sanitize etmeli', async () => {
    const zararliPayload = {
      unvan: 'Hacker Ltd <script>alert("XSS")</script>',
      vergiNoTckn: '1234567890',
      tip: 'musteri'
    };

    const res = await request(app)
      .post('/api/cari-hesaplar')
      .send(zararliPayload);

    expect(res.status).toBe(201);
    expect(res.body.unvan).toBe('Hacker Ltd ');
    expect(res.body.unvan).not.toContain('<script>');
  });

  it('3. Prototype Pollution saldırı anahtarlarını (__proto__, constructor) gövdeden ayıklamalı', async () => {
    const pollutionPayload = {
      unvan: 'Temiz Cari',
      __proto__: { isAdmin: true },
      tip: 'musteri'
    };

    const res = await request(app)
      .post('/api/cari-hesaplar')
      .send(pollutionPayload);

    expect(res.status).toBe(201);
    expect((({} as any).isAdmin)).toBeUndefined();
  });
});

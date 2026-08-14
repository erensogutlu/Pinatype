import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app, veritabaniSifirla } from '../index';

describe('Express REST API Endpoints (server/index.ts)', () => {
  beforeEach(() => {
    veritabaniSifirla();
  });

  describe('GET /api/kurlar', () => {
    it('Döviz kurlarını (USD, EUR, GBP) döndürmeli', async () => {
      const res = await request(app).get('/api/kurlar');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('USD');
      expect(res.body).toHaveProperty('EUR');
      expect(res.body).toHaveProperty('GBP');
      expect(res.body.USD).toHaveProperty('alis');
      expect(res.body.USD).toHaveProperty('satis');
    });
  });

  describe('GET /api/dashboard', () => {
    it('Dashboard finansal özet ve son işlemleri döndürmeli', async () => {
      const res = await request(app).get('/api/dashboard');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('ozet');
      expect(res.body.ozet).toHaveProperty('toplamGelir');
      expect(res.body.ozet).toHaveProperty('toplamGider');
      expect(res.body.ozet).toHaveProperty('netBakiye');
      expect(res.body.ozet).toHaveProperty('toplamAlacak');
      expect(res.body.ozet).toHaveProperty('toplamBorc');
      expect(res.body).toHaveProperty('nakitAkisi');
      expect(res.body).toHaveProperty('sonIslemler');
    });
  });

  describe('Cari Hesaplar API (/api/cari-hesaplar)', () => {
    it('GET /api/cari-hesaplar cari hesap listesini getirmeli', async () => {
      const res = await request(app).get('/api/cari-hesaplar');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('POST /api/cari-hesaplar yeni cari hesap eklemeli', async () => {
      const yeniCari = {
        unvan: 'Test Teknoloji A.Ş.',
        tip: 'musteri',
        vergiNoTckn: '1234567890',
        telefon: '5551112233',
        eposta: 'info@testteknoloji.com'
      };

      const res = await request(app).post('/api/cari-hesaplar').send(yeniCari);
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.unvan).toBe('Test Teknoloji A.Ş.');

      // Listede olduğunu doğrula
      const getRes = await request(app).get('/api/cari-hesaplar');
      const ekleneCari = getRes.body.find((c: any) => c.id === res.body.id);
      expect(ekleneCari).toBeDefined();
    });

    it('DELETE /api/cari-hesaplar/:id belirtilen cari hesabı silmeli', async () => {
      const getRes = await request(app).get('/api/cari-hesaplar');
      const silinecekId = getRes.body[0].id;

      const delRes = await request(app).delete(`/api/cari-hesaplar/${silinecekId}`);
      expect(delRes.status).toBe(200);
      expect(delRes.body.mesaj).toContain('başarıyla silindi');

      const afterRes = await request(app).get('/api/cari-hesaplar');
      const silindiMi = afterRes.body.find((c: any) => c.id === silinecekId);
      expect(silindiMi).toBeUndefined();
    });
  });

  describe('Kasa & Banka API (/api/kasa-banka)', () => {
    it('GET /api/kasa-banka hesapları ve işlemleri getirmeli', async () => {
      const res = await request(app).get('/api/kasa-banka');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('hesaplar');
      expect(res.body).toHaveProperty('islemler');
      expect(Array.isArray(res.body.hesaplar)).toBe(true);
    });

    it('POST /api/kasa-banka/islem gelir işlemi ekleyip bakiyeyi arttırmalı', async () => {
      const getRes = await request(app).get('/api/kasa-banka');
      const hesap = getRes.body.hesaplar[0];
      const baslangicBakiye = hesap.bakiye;

      const yeniIslem = {
        hesapId: hesap.id,
        islemTipi: 'gelir',
        kategori: 'Tahsilat',
        tutar: 5000,
        aciklama: 'Test Tahsilatı'
      };

      const res = await request(app).post('/api/kasa-banka/islem').send(yeniIslem);
      expect(res.status).toBe(201);
      expect(res.body.güncelHesap.bakiye).toBe(baslangicBakiye + 5000);
    });

    it('POST /api/kasa-banka/islem olmayan hesap için 404 dönmeli', async () => {
      const res = await request(app).post('/api/kasa-banka/islem').send({
        hesapId: 'olmayan-id',
        tutar: 100
      });
      expect(res.status).toBe(404);
    });
  });

  describe('Stok & Hizmet API (/api/stoklar)', () => {
    it('GET /api/stoklar stok listesini getirmeli', async () => {
      const res = await request(app).get('/api/stoklar');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('POST /api/stoklar yeni stok eklemeli', async () => {
      const yeniStok = {
        ad: 'Kablosuz Klavye',
        tip: 'urun',
        kategori: 'Elektronik',
        birim: 'Adet',
        alisFiyati: 500,
        satisFiyati: 850,
        kdvOrani: 20,
        miktar: 30
      };

      const res = await request(app).post('/api/stoklar').send(yeniStok);
      expect(res.status).toBe(201);
      expect(res.body.ad).toBe('Kablosuz Klavye');
      expect(res.body.miktar).toBe(30);
    });
  });

  describe('Fatura API (/api/faturalar)', () => {
    it('GET /api/faturalar fatura listesini getirmeli', async () => {
      const res = await request(app).get('/api/faturalar');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('POST /api/faturalar yeni satış faturası oluşturmalı ve stok/cari güncellemeli', async () => {
      const stoklar = (await request(app).get('/api/stoklar')).body;
      const cariler = (await request(app).get('/api/cari-hesaplar')).body;

      const hedefStok = stoklar[0];
      const hedefCari = cariler[0];
      const ilkMiktar = hedefStok.miktar;
      const ilkAlacak = hedefCari.alacakBakiye;

      const yeniFatura = {
        faturaTipi: 'satis',
        senaryo: 'e-Fatura',
        cariId: hedefCari.id,
        cariUnvan: hedefCari.unvan,
        araTutar: 1000,
        toplamKdv: 200,
        genelToplam: 1200,
        kalemler: [
          {
            stokId: hedefStok.id,
            stokKodu: hedefStok.kod,
            stokAdi: hedefStok.ad,
            miktar: 2,
            birim: 'Adet',
            birimFiyat: 500,
            kdvOrani: 20,
            toplamTutar: 1200
          }
        ]
      };

      const res = await request(app).post('/api/faturalar').send(yeniFatura);
      expect(res.status).toBe(201);
      expect(res.body.genelToplam).toBe(1200);

      // Stok miktarının düştüğünü doğrula (satış faturası)
      const guncelStoklar = (await request(app).get('/api/stoklar')).body;
      const guncelStok = guncelStoklar.find((s: any) => s.id === hedefStok.id);
      expect(guncelStok.miktar).toBe(Math.max(0, ilkMiktar - 2));

      // Cari alacağının arttığını doğrula
      const guncelCariler = (await request(app).get('/api/cari-hesaplar')).body;
      const guncelCari = guncelCariler.find((c: any) => c.id === hedefCari.id);
      expect(guncelCari.alacakBakiye).toBe(ilkAlacak + 1200);
    });
  });
});

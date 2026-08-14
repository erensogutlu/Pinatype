import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import http from 'http';
import {
  ilkCariHesaplar,
  ilkKasaBankaHesaplari,
  ilkKasaIslemleri,
  ilkStoklar,
  ilkFaturalar,
  ilkAylikNakitAkisi
} from '../src/mock/baslangicVerileri.js';
import { CariHesap, KasaBankaHesap, KasaIslem, StokUrun, Fatura } from '../src/types/muhasebe.js';
import {
  guvenlikBasliklari,
  apiHizSinirlayici,
  girdiSanitizasyonu,
  guvenliHataYonetici
} from './securityMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Güvenlik Katmanları (OWASP & DoS Koruması)
app.use(guvenlikBasliklari);
const corsOrigin = process.env.CORS_ORIGIN && process.env.CORS_ORIGIN !== '*'
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim())
  : true;
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '2mb' }));


app.use(girdiSanitizasyonu);
app.use('/api', apiHizSinirlayici);

// Dosya Tabanlı Persistence Veritabanı Yolu
const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'veritabani.json');

// Veritabanı Durumu
let veritabaniCariHesaplar: CariHesap[] = [];
let veritabaniKasaBanka: KasaBankaHesap[] = [];
let veritabaniKasaIslemleri: KasaIslem[] = [];
let veritabaniStoklar: StokUrun[] = [];
let veritabaniFaturalar: Fatura[] = [];

function veritabaniYukle() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const veri = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(veri);
      veritabaniCariHesaplar = parsed.cariHesaplar || [...ilkCariHesaplar];
      veritabaniKasaBanka = parsed.kasaBanka || [...ilkKasaBankaHesaplari];
      veritabaniKasaIslemleri = parsed.kasaIslemleri || [...ilkKasaIslemleri];
      veritabaniStoklar = parsed.stoklar || [...ilkStoklar];
      veritabaniFaturalar = parsed.faturalar || [...ilkFaturalar];
    } else {
      veritabaniSifirla();
    }
  } catch (err) {
    console.error('Veritabanı okuma hatası, varsayılan veriler yükleniyor:', err);
    veritabaniSifirla();
  }
}

function veritabaniKaydet() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const veri = {
      cariHesaplar: veritabaniCariHesaplar,
      kasaBanka: veritabaniKasaBanka,
      kasaIslemleri: veritabaniKasaIslemleri,
      stoklar: veritabaniStoklar,
      faturalar: veritabaniFaturalar
    };
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(veri, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Veritabanı kaydetme hatası:', err);
  }
}

function veritabaniSifirla() {
  veritabaniCariHesaplar = [...ilkCariHesaplar];
  veritabaniKasaBanka = [...ilkKasaBankaHesaplari];
  veritabaniKasaIslemleri = [...ilkKasaIslemleri];
  veritabaniStoklar = [...ilkStoklar];
  veritabaniFaturalar = [...ilkFaturalar];
  veritabaniKaydet();
}

veritabaniYukle();

// --- TCMB CANLI KURLAR API ---
app.get('/api/kurlar', (req, res) => {
  // TCMB Canlı XML'den Veri Çekme
  http.get('http://www.tcmb.gov.tr/kurlar/today.xml', (tcmbRes) => {
    let rawXml = '';
    tcmbRes.on('data', chunk => { rawXml += chunk; });
    tcmbRes.on('end', () => {
      try {
        const usdMatch = rawXml.match(/<Currency CrossOrder="0" CurrencyCode="USD">[\s\S]*?<ForexBuying>(.*?)<\/ForexBuying>[\s\S]*?<ForexSelling>(.*?)<\/ForexSelling>/);
        const eurMatch = rawXml.match(/<Currency CrossOrder="0" CurrencyCode="EUR">[\s\S]*?<ForexBuying>(.*?)<\/ForexBuying>[\s\S]*?<ForexSelling>(.*?)<\/ForexSelling>/);
        const gbpMatch = rawXml.match(/<Currency CrossOrder="0" CurrencyCode="GBP">[\s\S]*?<ForexBuying>(.*?)<\/ForexBuying>[\s\S]*?<ForexSelling>(.*?)<\/ForexSelling>/);

        const kurlar = {
          USD: usdMatch ? { alis: parseFloat(usdMatch[1]), satis: parseFloat(usdMatch[2]) } : { alis: 33.85, satis: 33.95 },
          EUR: eurMatch ? { alis: parseFloat(eurMatch[1]), satis: parseFloat(eurMatch[2]) } : { alis: 36.90, satis: 37.05 },
          GBP: gbpMatch ? { alis: parseFloat(gbpMatch[1]), satis: parseFloat(gbpMatch[2]) } : { alis: 43.10, satis: 43.30 },
          tarih: new Date().toISOString().split('T')[0],
          kaynak: 'TCMB Canlı Döviz Kuru Servisi'
        };

        res.json(kurlar);
      } catch (e) {
        res.json({
          USD: { alis: 33.85, satis: 33.95 },
          EUR: { alis: 36.90, satis: 37.05 },
          GBP: { alis: 43.10, satis: 43.30 },
          tarih: new Date().toISOString().split('T')[0],
          kaynak: 'Pinatype Sabit Kur Servisi'
        });
      }
    });
  }).on('error', () => {
    res.json({
      USD: { alis: 33.85, satis: 33.95 },
      EUR: { alis: 36.90, satis: 37.05 },
      GBP: { alis: 43.10, satis: 43.30 },
      tarih: new Date().toISOString().split('T')[0],
      kaynak: 'Pinatype Çevrimdışı Kur Servisi'
    });
  });
});

// --- DASHBOARD API ---
app.get('/api/dashboard', (req, res) => {
  const toplamGelir = veritabaniKasaIslemleri
    .filter(i => i.islemTipi === 'gelir')
    .reduce((toplam, i) => toplam + i.tutar, 0);

  const toplamGider = veritabaniKasaIslemleri
    .filter(i => i.islemTipi === 'gider')
    .reduce((toplam, i) => toplam + i.tutar, 0);

  const netBakiye = veritabaniKasaBanka.reduce((toplam, h) => toplam + h.bakiye, 0);
  const toplamAlacak = veritabaniCariHesaplar.reduce((toplam, c) => toplam + c.alacakBakiye, 0);
  const toplamBorc = veritabaniCariHesaplar.reduce((toplam, c) => toplam + c.borcBakiye, 0);
  const kritikStokSayisi = veritabaniStoklar.filter(s => s.miktar <= s.kritikStokMiktari).length;
  const bekleyenFaturaSayisi = veritabaniFaturalar.filter(f => f.durum === 'bekliyor' || f.durum === 'gecikmede').length;

  res.json({
    ozet: {
      toplamGelir,
      toplamGider,
      netBakiye,
      toplamAlacak,
      toplamBorc,
      toplamStokSayisi: veritabaniStoklar.length,
      kritikStokSayisi,
      bekleyenFaturaSayisi
    },
    nakitAkisi: ilkAylikNakitAkisi,
    sonIslemler: veritabaniKasaIslemleri.slice(0, 5)
  });
});

// --- CARİ HESAPLAR API ---
app.get('/api/cari-hesaplar', (req, res) => {
  res.json(veritabaniCariHesaplar);
});

app.post('/api/cari-hesaplar', (req, res) => {
  const yeniCari: CariHesap = {
    id: `cari-${Date.now()}`,
    unvan: req.body.unvan,
    tip: req.body.tip || 'musteri',
    vergiDairesi: req.body.vergiDairesi || '',
    vergiNoTckn: req.body.vergiNoTckn || '',
    telefon: req.body.telefon || '',
    eposta: req.body.eposta || '',
    adres: req.body.adres || '',
    alacakBakiye: Number(req.body.alacakBakiye) || 0,
    borcBakiye: Number(req.body.borcBakiye) || 0,
    durum: 'aktif',
    olusturmaTarihi: new Date().toISOString().split('T')[0]
  };

  veritabaniCariHesaplar.unshift(yeniCari);
  veritabaniKaydet();
  res.status(201).json(yeniCari);
});

app.delete('/api/cari-hesaplar/:id', (req, res) => {
  const { id } = req.params;
  veritabaniCariHesaplar = veritabaniCariHesaplar.filter(c => c.id !== id);
  veritabaniKaydet();
  res.json({ mesaj: 'Cari başarıyla silindi.' });
});

// --- KASA & BANKA API ---
app.get('/api/kasa-banka', (req, res) => {
  res.json({
    hesaplar: veritabaniKasaBanka,
    islemler: veritabaniKasaIslemleri
  });
});

app.post('/api/kasa-banka/islem', (req, res) => {
  const { hesapId, islemTipi, kategori, tutar, aciklama, cariId, cariUnvan, evrakNo, hedefHesapId } = req.body;
  const hesap = veritabaniKasaBanka.find(h => h.id === hesapId);
  if (!hesap) {
    res.status(404).json({ mesaj: 'Hesap bulunamadı.' });
    return;
  }

  const islemTutari = Number(tutar);
  if (islemTipi === 'gelir') {
    hesap.bakiye += islemTutari;
  } else if (islemTipi === 'gider') {
    hesap.bakiye -= islemTutari;
  } else if (islemTipi === 'virman' && hedefHesapId) {
    const hedef = veritabaniKasaBanka.find(h => h.id === hedefHesapId);
    if (hedef) {
      hesap.bakiye -= islemTutari;
      hedef.bakiye += islemTutari;
    }
  }

  const yeniIslem: KasaIslem = {
    id: `isl-${Date.now()}`,
    hesapId,
    hesapAdi: hesap.hesapAdi,
    islemTipi,
    kategori,
    tutar: islemTutari,
    tarih: new Date().toISOString().split('T')[0],
    cariId,
    cariUnvan,
    aciklama,
    evrakNo
  };

  veritabaniKasaIslemleri.unshift(yeniIslem);
  veritabaniKaydet();
  res.status(201).json({ islem: yeniIslem, güncelHesap: hesap });
});

// --- STOK & HİZMET API ---
app.get('/api/stoklar', (req, res) => {
  res.json(veritabaniStoklar);
});

app.post('/api/stoklar', (req, res) => {
  const yeniStok: StokUrun = {
    id: `stok-${Date.now()}`,
    kod: req.body.kod || `STK-${Math.floor(100 + Math.random() * 900)}`,
    ad: req.body.ad,
    tip: req.body.tip || 'urun',
    kategori: req.body.kategori || 'Genel',
    birim: req.body.birim || 'Adet',
    alisFiyati: Number(req.body.alisFiyati) || 0,
    satisFiyati: Number(req.body.satisFiyati) || 0,
    kdvOrani: Number(req.body.kdvOrani) || 20,
    miktar: Number(req.body.miktar) || 0,
    kritikStokMiktari: Number(req.body.kritikStokMiktari) || 5,
    aciklama: req.body.aciklama || ''
  };

  veritabaniStoklar.unshift(yeniStok);
  veritabaniKaydet();
  res.status(201).json(yeniStok);
});

// --- FATURA API ---
app.get('/api/faturalar', (req, res) => {
  res.json(veritabaniFaturalar);
});

app.post('/api/faturalar', (req, res) => {
  const yeniFatura: Fatura = {
    id: `fat-${Date.now()}`,
    faturaNo: req.body.faturaNo || `PNT2026${Math.floor(1000000 + Math.random() * 9000000)}`,
    faturaTipi: req.body.faturaTipi || 'satis',
    senaryo: req.body.senaryo || 'e-Fatura',
    cariId: req.body.cariId,
    cariUnvan: req.body.cariUnvan,
    cariVergiNo: req.body.cariVergiNo || '',
    tarih: req.body.tarih || new Date().toISOString().split('T')[0],
    vadeTarihi: req.body.vadeTarihi || new Date().toISOString().split('T')[0],
    kalemler: req.body.kalemler || [],
    araTutar: Number(req.body.araTutar) || 0,
    toplamIskonto: Number(req.body.toplamIskonto) || 0,
    toplamKdv: Number(req.body.toplamKdv) || 0,
    toplamTevkifat: Number(req.body.toplamTevkifat) || 0,
    genelToplam: Number(req.body.genelToplam) || 0,
    durum: req.body.durum || 'bekliyor',
    notlar: req.body.notlar || ''
  };

  if (yeniFatura.kalemler && yeniFatura.kalemler.length > 0) {
    yeniFatura.kalemler.forEach(kalem => {
      const stok = veritabaniStoklar.find(s => s.id === kalem.stokId);
      if (stok && stok.tip === 'urun') {
        if (yeniFatura.faturaTipi === 'satis') {
          stok.miktar = Math.max(0, stok.miktar - kalem.miktar);
        } else {
          stok.miktar += kalem.miktar;
        }
      }
    });
  }

  const cari = veritabaniCariHesaplar.find(c => c.id === yeniFatura.cariId);
  if (cari) {
    if (yeniFatura.faturaTipi === 'satis') {
      cari.alacakBakiye += yeniFatura.genelToplam;
    } else {
      cari.borcBakiye += yeniFatura.genelToplam;
    }
  }

  veritabaniFaturalar.unshift(yeniFatura);
  veritabaniKaydet();
  res.status(201).json(yeniFatura);
});

// --- SAĞLIK & ÇALIŞMA KONTROLÜ (HEALTH CHECK) ---
app.get('/api/health', (req, res) => {
  res.json({
    durum: 'aktif',
    versiyon: '1.0.0',
    servis: 'Pinatype Ön Muhasebe & ERP API',
    uptime: Math.floor(process.uptime()),
    tarih: new Date().toISOString(),
    ortam: process.env.NODE_ENV || 'development'
  });
});

// --- ÜRETİM MODU STATİK DOSYA SUNUMU (SPA) ---
const DIST_DIR = path.join(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, {
    maxAge: '1d',
    etag: true
  }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Güvenli Hata Yakalayıcı (Tüm rotalardan sonra)
app.use(guvenliHataYonetici);

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    console.log(`🚀 Pinatype Ön Muhasebe Sunucusu http://localhost:${PORT} üzerinde başarıyla çalışıyor. [Ortam: ${process.env.NODE_ENV || 'development'}]`);
  });

  const kapat = () => {
    console.log('Sunucu kapatılıyor, veritabanı güvenle kaydedildi...');
    veritabaniKaydet();
    server.close(() => {
      console.log('Pinatype sunucusu güvenli şekilde durduruldu.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', kapat);
  process.on('SIGINT', kapat);
}

export { app, veritabaniSifirla };


# Pinatype Ön Muhasebe & ERP

KOBİ'ler ve işletmeler için React, TypeScript, Vite, Express ve Tailwind CSS ile geliştirilmiş modern, hızlı ve tam kapsamlı bulut ön muhasebe ve finans yönetim sistemi.

**Canlı Demo:** [https://pinatype.onrender.com](https://pinatype.onrender.com)

---

## Özellikler ve Modüller

- **Dashboard ve Nakit Akışı:** Gerçek zamanlı gelir-gider takibi, net bakiye grafikleri ve nakit akışı projeksiyonları.
- **Cari Hesap Yönetimi:** Müşteri ve tedarikçi kayıtları, bakiye yaşlandırma, hesap ekstreleri ve KVKK uyumluluk modülü.
- **Kasa, Banka ve POS:** Çoklu kasa/banka hesapları, virman işlemleri, POS komisyon takibi ve TCMB canlı kur entegrasyonu.
- **Stok, Depo ve Barkod:** Ürün/hizmet takibi, kritik stok alarmları, depo transferleri ve perakende barkodlu POS satış ekranı.
- **Fatura, İrsaliye ve Teklif:** e-Fatura/e-Arşiv desteği, şablonlu PDF çıktısı, irsaliye-fatura eşleştirme ve kargo takip entegrasyonu.
- **Abonelik ve Tekrarlı Faturalama:** Periyodik müşteri abonelikleri ve otomatik fatura oluşturma.
- **Üretim (BOM) ve Masraf Merkezleri:** Reçete tanımlama, hammadde sarfiyatı ve proje bazlı masraf/bütçe takibi.
- **Çek, Senet ve Mutabakat:** Alınan/verilen çek portföy yönetimi ve BA/BS cari mutabakat sistemi.
- **Raporlar ve Mali Müşavir:** KDV beyannamesi özeti, gelir-gider tablosu, Excel içe/dışa aktarımı.
- **OWASP Güvenlik Standartları:** HTTP güvenlik başlıkları, rate limiting (istek hız sınırlama), XSS ve Prototype Pollution koruması, güvenli JSON ayrıştırma.

---

## Teknoloji Yığını

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express, TSX
- **Veri ve Senkronizasyon:** REST API, Dosya Tabanlı Persistence (`server/data/veritabani.json`), LocalStorage yedekliliği
- **Test:** Vitest, Testing Library, Supertest (80+ test)

---

## Hızlı Başlangıç

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Ortam Değişkenlerini Tanımlayın

```bash
cp .env.example .env
```

### 3. Geliştirme Sunucusunu Başlatın (Tek Komut)

```bash
npm start
# veya
npm run dev:full
```
*Frontend `http://localhost:3000` ve API `http://localhost:5000` üzerinde eşzamanlı başlar.*

---

## Komut Referansı

| Komut | Açıklama |
| :--- | :--- |
| `npm start` | Hem frontend hem backend sunucusunu birlikte başlatır |
| `npm run dev` | Sadece Vite önyüz geliştirme sunucusunu başlatır (`:3000`) |
| `npm run server` | Sadece Express backend API sunucusunu başlatır (`:5000`) |
| `npm run build` | TypeScript tip kontrolü yapar ve Vite üretim bundle'ı üretir (`dist/`) |
| `npm run start:prod` | Üretim modunda Express sunucusunu çalıştırır |
| `npm test` | Vitest ile tüm birim ve güvenlik testlerini çalıştırır |

---

## Canlı Dağıtım (Render)

Proje, Render üzerinde tek bir web servisi olarak (frontend + backend aynı orijinde) çalışacak şekilde yapılandırılmıştır:

1. Render Dashboard üzerinden **New Web Service** seçin.
2. Bu depoyu bağlayın (`render.yaml` otomatik algılanır).
3. **Build Command:** `npm install && npm run build`
4. **Start Command:** `npm run start:prod`
5. Servis URL'niz: `https://pinatype.onrender.com`

---

## Proje Yapısı

```text
Pinatype/
├── dist/                  # Derlenmiş üretim frontend dosyaları (SPA)
├── public/                # Statik varlıklar, ikonlar, manifest ve PWA servis işçisi
├── server/                # Express API sunucusu, güvenlik ara katmanları ve testler
│   ├── data/              # JSON tabanlı veritabanı persistence dosyası
│   ├── securityMiddleware.ts # OWASP güvenlik başlıkları, rate limiting, sanitization
│   └── index.ts           # REST API rotaları & statik dosya sunumu
├── src/
│   ├── components/        # Modüler UI bileşenleri (Cari, Fatura, Stok, Kasa, Raporlar vb.)
│   ├── context/           # Global State (MuhasebeContext & ToastContext)
│   ├── mock/              # Başlangıç ve örnek finansal veriler
│   ├── services/          # API senkronizasyon ve kur çekim servisleri
│   ├── types/             # TypeScript veri modelleri ve arayüzler
│   └── utils/             # Güvenlik, doğrulama, simülasyon ve PDF/Excel yardımcıları
├── render.yaml            # Render tek tıkla dağıtım konfigürasyonu
└── package.json           # Proje scriptleri ve bağımlılıkları
```

---

## Lisans

Bu proje özel mülkiyettir (Private). Tüm hakları saklıdır.


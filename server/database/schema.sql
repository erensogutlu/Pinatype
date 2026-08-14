-- Pinatype Bulut Tabanlı Ön Muhasebe Yazılımı - PostgreSQL Veritabanı Şeması

CREATE TABLE IF NOT EXISTS cari_hesaplar (
    id VARCHAR(50) PRIMARY KEY,
    unvan VARCHAR(255) NOT NULL,
    tip VARCHAR(20) NOT NULL CHECK (tip IN ('musteri', 'tedarikci', 'hepsi')),
    vergi_dairesi VARCHAR(100),
    vergi_no_tckn VARCHAR(20),
    telefon VARCHAR(30),
    eposta VARCHAR(100),
    adres TEXT,
    alacak_bakiye DECIMAL(15, 2) DEFAULT 0.00,
    borc_bakiye DECIMAL(15, 2) DEFAULT 0.00,
    durum VARCHAR(10) DEFAULT 'aktif' CHECK (durum IN ('aktif', 'pasif')),
    olusturma_tarihi DATE DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS kasa_banka_hesaplari (
    id VARCHAR(50) PRIMARY KEY,
    hesap_adi VARCHAR(150) NOT NULL,
    tur VARCHAR(30) NOT NULL CHECK (tur IN ('nakit_kasa', 'vadesiz_banka', 'pos_hesabi', 'kredi_karti')),
    banka_adi VARCHAR(100),
    iban VARCHAR(50),
    bakiye DECIMAL(15, 2) DEFAULT 0.00,
    para_birimi VARCHAR(5) DEFAULT 'TRY',
    durum VARCHAR(10) DEFAULT 'aktif'
);

CREATE TABLE IF NOT EXISTS stok_urunler (
    id VARCHAR(50) PRIMARY KEY,
    kod VARCHAR(50) UNIQUE NOT NULL,
    ad VARCHAR(255) NOT NULL,
    tip VARCHAR(20) NOT NULL CHECK (tip IN ('urun', 'hizmet')),
    kategori VARCHAR(100),
    birim VARCHAR(20) NOT NULL,
    alis_fiyati DECIMAL(15, 2) DEFAULT 0.00,
    satis_fiyati DECIMAL(15, 2) DEFAULT 0.00,
    kdv_orani INT DEFAULT 20,
    miktar DECIMAL(12, 2) DEFAULT 0.00,
    kritik_stok_miktari DECIMAL(12, 2) DEFAULT 0.00,
    aciklama TEXT
);

CREATE TABLE IF NOT EXISTS faturalar (
    id VARCHAR(50) PRIMARY KEY,
    fatura_no VARCHAR(50) UNIQUE NOT NULL,
    fatura_tipi VARCHAR(10) NOT NULL CHECK (fatura_tipi IN ('satis', 'alis')),
    senaryo VARCHAR(20) DEFAULT 'e-Fatura',
    cari_id VARCHAR(50) REFERENCES cari_hesaplar(id) ON DELETE SET NULL,
    cari_unvan VARCHAR(255) NOT NULL,
    cari_vergi_no VARCHAR(20),
    tarih DATE NOT NULL,
    vade_tarihi DATE NOT NULL,
    ara_tutar DECIMAL(15, 2) DEFAULT 0.00,
    toplam_iskonto DECIMAL(15, 2) DEFAULT 0.00,
    toplam_kdv DECIMAL(15, 2) DEFAULT 0.00,
    toplam_tevkifat DECIMAL(15, 2) DEFAULT 0.00,
    genel_toplam DECIMAL(15, 2) DEFAULT 0.00,
    durum VARCHAR(20) NOT NULL CHECK (durum IN ('odendi', 'bekliyor', 'gecikmede', 'iptal')),
    notlar TEXT
);

CREATE TABLE IF NOT EXISTS fatura_kalemleri (
    id VARCHAR(50) PRIMARY KEY,
    fatura_id VARCHAR(50) REFERENCES faturalar(id) ON DELETE CASCADE,
    stok_id VARCHAR(50) REFERENCES stok_urunler(id) ON DELETE SET NULL,
    stok_kodu VARCHAR(50),
    stok_adi VARCHAR(255),
    birim VARCHAR(20),
    miktar DECIMAL(12, 2) NOT NULL,
    birim_fiyat DECIMAL(15, 2) NOT NULL,
    kdv_orani INT DEFAULT 20,
    iskonto_orani DECIMAL(5, 2) DEFAULT 0.00,
    tevkifat_orani DECIMAL(5, 2) DEFAULT 0.00,
    ara_tutar DECIMAL(15, 2) NOT NULL,
    iskonto_tutari DECIMAL(15, 2) DEFAULT 0.00,
    kdv_tutari DECIMAL(15, 2) DEFAULT 0.00,
    tevkifat_tutari DECIMAL(15, 2) DEFAULT 0.00,
    genel_toplam DECIMAL(15, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS kasa_islemleri (
    id VARCHAR(50) PRIMARY KEY,
    hesap_id VARCHAR(50) REFERENCES kasa_banka_hesaplari(id) ON DELETE CASCADE,
    islem_tipi VARCHAR(10) NOT NULL CHECK (islem_tipi IN ('gelir', 'gider', 'virman')),
    kategori VARCHAR(100) NOT NULL,
    tutar DECIMAL(15, 2) NOT NULL,
    tarih DATE NOT NULL,
    cari_id VARCHAR(50) REFERENCES cari_hesaplar(id) ON DELETE SET NULL,
    cari_unvan VARCHAR(255),
    aciklama TEXT,
    evrak_no VARCHAR(50)
);

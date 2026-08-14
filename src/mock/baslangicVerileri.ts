import {
  CariHesap,
  KasaBankaHesap,
  KasaIslem,
  StokUrun,
  Fatura,
  AylikNakitAkisi,
  Kullanici,
  CekSenaryo,
  DovizKuru,
  Teklif,
  Irsaliye,
  GelenFatura,
  Depo,
  DepoTransferFisi,
  Personel,
  PersonelIslem,
  AcikBankaIslem,
  SanalPosIslem,
  CariMutabakat
} from '../types/muhasebe';

// TEK DEMO KULLANICI - TAM YETKİLİ
export const demoKullanicilar: Kullanici[] = [
  {
    id: 'usr-1',
    adSoyad: 'Ahmet Yılmaz',
    eposta: 'demo@pinatype.com',
    unvan: 'Şirket Yöneticisi',
    rol: 'yonetici',
    avatarColor: 'from-[#C71140] to-rose-500'
  }
];

export const tcmbDovizKurlari: DovizKuru = {
  USD: 36.85,
  EUR: 39.40,
  GBP: 46.20,
  guncellemeTarihi: '2026-08-10 TCMB Kurları'
};

export const ilkTeklifler: Teklif[] = [
  {
    id: 'tek-1',
    teklifNo: 'TK20260001',
    cariId: 'cari-1',
    cariUnvan: 'TeknoLojik Çözümler Ltd. Şti.',
    tarih: '2026-08-05',
    gecerlilikTarihi: '2026-08-25',
    durum: 'gonderildi',
    notlar: 'Teklifimiz 20 gün geçerlidir. Ödeme %50 peşin %50 teslimatta.',
    kalemler: [
      {
        id: 'tk-1',
        stokId: 'stok-1',
        stokKodu: 'STK-001',
        stokAdi: 'ProBook Ultrabook 16GB i7',
        birim: 'Adet',
        miktar: 2,
        birimFiyat: 38500.00,
        kdvOrani: 20,
        iskontoOrani: 5,
        tevkifatOrani: 0,
        araTutar: 77000.00,
        iskontoTutari: 3850.00,
        kdvTutari: 14630.00,
        tevkifatTutari: 0,
        genelToplam: 87780.00
      }
    ],
    araTutar: 77000.00,
    toplamKdv: 14630.00,
    genelToplam: 87780.00
  },
  {
    id: 'tek-2',
    teklifNo: 'TK20260002',
    cariId: 'cari-3',
    cariUnvan: 'Zirve Mimarlık & Mühendislik',
    tarih: '2026-08-08',
    gecerlilikTarihi: '2026-08-30',
    durum: 'onaylandi',
    notlar: 'Müşteri tarafından onaylanan özel yazılım projesi teklifi.',
    kalemler: [
      {
        id: 'tk-2',
        stokId: 'stok-4',
        stokKodu: 'HZ-001',
        stokAdi: 'Kurumsal Web Yazılım & Portal Geliştirme',
        birim: 'Saat',
        miktar: 60,
        birimFiyat: 2500.00,
        kdvOrani: 20,
        iskontoOrani: 0,
        tevkifatOrani: 0,
        araTutar: 150000.00,
        iskontoTutari: 0,
        kdvTutari: 30000.00,
        tevkifatTutari: 0,
        genelToplam: 180000.00
      }
    ],
    araTutar: 150000.00,
    toplamKdv: 30000.00,
    genelToplam: 180000.00
  }
];

export const ilkIrsaliyeler: Irsaliye[] = [
  {
    id: 'irs-1',
    irsaliyeNo: 'IRS20260001',
    cariId: 'cari-1',
    cariUnvan: 'TeknoLojik Çözümler Ltd. Şti.',
    sevkTarihi: '2026-08-09',
    plakaNo: '34 AB 9012',
    soforAdSoyad: 'Mehmet Yılmaz',
    teslimatAdresi: 'Atatürk Cad. No:42/B Kadıköy / İstanbul',
    durum: 'yolda',
    notlar: 'Kırılabilir hassas donanım sevk araç teslimatı.',
    kalemler: [
      {
        id: 'ik-1',
        stokId: 'stok-1',
        stokAdi: 'ProBook Ultrabook 16GB i7',
        birim: 'Adet',
        miktar: 2
      },
      {
        id: 'ik-2',
        stokId: 'stok-2',
        stokAdi: 'Ergonomik Kablosuz Mekanik Klavye',
        birim: 'Adet',
        miktar: 5
      }
    ]
  }
];

export const ilkCekler: CekSenaryo[] = [
  {
    id: 'cek-1',
    cekNo: 'CK-2026-9011',
    tur: 'alinan',
    kesideci: 'TeknoLojik Çözümler Ltd. Şti.',
    alacakliUnvan: 'Pinatype Bilişim A.Ş.',
    bankaAdi: 'Garanti BBVA - Kadıköy Şb.',
    tutar: 48500.00,
    vadeTarihi: '2026-09-15',
    durum: 'portfoyde',
    cariId: 'cari-1',
    aciklama: 'Yazılım teslimatı karşılığı alınan vadeli müşteri çeki'
  },
  {
    id: 'cek-2',
    cekNo: 'CK-2026-9012',
    tur: 'alinan',
    kesideci: 'Zirve Mimarlık & Mühendislik',
    alacakliUnvan: 'Pinatype Bilişim A.Ş.',
    bankaAdi: 'Türkiye İş Bankası - Beşiktaş Şb.',
    tutar: 112000.00,
    vadeTarihi: '2026-08-28',
    durum: 'bankada',
    cariId: 'cari-3',
    aciklama: 'Takasa verilen müşteri çeki'
  },
  {
    id: 'cek-3',
    cekNo: 'PNT-CK-00192',
    tur: 'verilen',
    kesideci: 'Pinatype Bilişim A.Ş.',
    alacakliUnvan: 'Global Donanım ve Tedarik A.Ş.',
    bankaAdi: 'Garanti BBVA Vadesiz Ticari',
    tutar: 32400.00,
    vadeTarihi: '2026-09-05',
    durum: 'portfoyde',
    cariId: 'cari-2',
    aciklama: 'Sunucu alımı karşılığı verilen firma çekimiz'
  }
];

export const ilkCariHesaplar: CariHesap[] = [
  {
    id: 'cari-1',
    unvan: 'TeknoLojik Çözümler Ltd. Şti.',
    tip: 'musteri',
    vergiDairesi: 'Kadıköy',
    vergiNoTckn: '8490192841',
    telefon: '+90 216 555 0192',
    eposta: 'muhasebe@teknolojik.com.tr',
    adres: 'Atatürk Cad. No:42/B Kadıköy / İstanbul',
    alacakBakiye: 48500.00,
    borcBakiye: 0.00,
    durum: 'aktif',
    olusturmaTarihi: '2026-01-15',
  },
  {
    id: 'cari-2',
    unvan: 'Global Donanım ve Tedarik A.Ş.',
    tip: 'tedarikci',
    vergiDairesi: 'Mecidiyeköy',
    vergiNoTckn: '3920194812',
    telefon: '+90 212 444 0988',
    eposta: 'siparis@globaldonanim.com',
    adres: 'Büyükdere Cad. Maslak Plaza No:102 Sarıyer / İstanbul',
    alacakBakiye: 0.00,
    borcBakiye: 32400.00,
    durum: 'aktif',
    olusturmaTarihi: '2026-02-01',
  },
  {
    id: 'cari-3',
    unvan: 'Zirve Mimarlık & Mühendislik',
    tip: 'musteri',
    vergiDairesi: 'Beşiktaş',
    vergiNoTckn: '9810293847',
    telefon: '+90 212 288 3311',
    eposta: 'info@zirvemimarlik.com',
    adres: 'Barbaros Bulvarı No:14 Beşiktaş / İstanbul',
    alacakBakiye: 112000.00,
    borcBakiye: 0.00,
    durum: 'aktif',
    olusturmaTarihi: '2026-03-10',
  },
  {
    id: 'cari-4',
    unvan: 'Bulut Bilişim ve Servis A.Ş.',
    tip: 'tedarikci',
    vergiDairesi: 'Beyoğlu',
    vergiNoTckn: '1293847561',
    telefon: '+90 212 312 9000',
    eposta: 'faturalar@bulutbilisim.com',
    adres: 'İstiklal Cad. No:88 Beyoğlu / İstanbul',
    alacakBakiye: 0.00,
    borcBakiye: 18500.00,
    durum: 'aktif',
    olusturmaTarihi: '2026-04-05',
  },
  {
    id: 'cari-5',
    unvan: 'Yenilikçi Danışmanlık A.Ş.',
    tip: 'hepsi',
    vergiDairesi: 'Çankaya',
    vergiNoTckn: '7740192834',
    telefon: '+90 312 430 1122',
    eposta: 'iletisim@yenilikci.com.tr',
    adres: 'Kızılay Mah. Atatürk Bulvarı No:19 Çankaya / Ankara',
    alacakBakiye: 24000.00,
    borcBakiye: 8500.00,
    durum: 'aktif',
    olusturmaTarihi: '2026-05-20',
  }
];

export const ilkKasaBankaHesaplari: KasaBankaHesap[] = [
  {
    id: 'hesap-1',
    hesapAdi: 'Merkez TL Kasa',
    tur: 'nakit_kasa',
    bakiye: 38450.00,
    paraBirimi: 'TRY',
    durum: 'aktif'
  },
  {
    id: 'hesap-2',
    hesapAdi: 'Garanti BBVA Vadesiz Ticari',
    tur: 'vadesiz_banka',
    bankaAdi: 'Garanti BBVA',
    iban: 'TR62 0006 2000 0000 1234 5678 90',
    bakiye: 245800.00,
    paraBirimi: 'TRY',
    durum: 'aktif'
  },
  {
    id: 'hesap-3',
    hesapAdi: 'İş Bankası Şirket Hesabı',
    tur: 'vadesiz_banka',
    bankaAdi: 'Türkiye İş Bankası',
    iban: 'TR45 0006 4000 0000 9876 5432 10',
    bakiye: 182400.00,
    paraBirimi: 'TRY',
    durum: 'aktif'
  },
  {
    id: 'hesap-4',
    hesapAdi: 'Ziraat Bankası POS Hesabı',
    tur: 'pos_hesabi',
    bankaAdi: 'Ziraat Bankası',
    bakiye: 54100.00,
    paraBirimi: 'TRY',
    durum: 'aktif'
  }
];

export const ilkStoklar: StokUrun[] = [
  {
    id: 'stok-1',
    kod: 'STK-001',
    ad: 'ProBook Ultrabook 16GB i7',
    tip: 'urun',
    kategori: 'Bilgisayar & Donanım',
    birim: 'Adet',
    alisFiyati: 28000.00,
    satisFiyati: 38500.00,
    kdvOrani: 20,
    miktar: 14,
    kritikStokMiktari: 5,
    aciklama: 'Yüksek performanslı iş istasyonu bilgisayar'
  },
  {
    id: 'stok-2',
    kod: 'STK-002',
    ad: 'Ergonomik Kablosuz Mekanik Klavye',
    tip: 'urun',
    kategori: 'Aksesuar',
    birim: 'Adet',
    alisFiyati: 1400.00,
    satisFiyati: 2450.00,
    kdvOrani: 20,
    miktar: 3,
    kritikStokMiktari: 5,
    aciklama: 'RGB aydınlatmalı Türkçe Q mekanik klavye'
  },
  {
    id: 'stok-3',
    kod: 'STK-003',
    ad: '4K Ultra HD 27" Monitör',
    tip: 'urun',
    kategori: 'Görüntü Sistemleri',
    birim: 'Adet',
    alisFiyati: 7500.00,
    satisFiyati: 11900.00,
    kdvOrani: 20,
    miktar: 8,
    kritikStokMiktari: 3,
    aciklama: 'IPS panel 144Hz tasarımcı monitörü'
  },
  {
    id: 'stok-4',
    kod: 'HZ-001',
    ad: 'Kurumsal Web Yazılım & Portal Geliştirme',
    tip: 'hizmet',
    kategori: 'Yazılım Hizmetleri',
    birim: 'Saat',
    alisFiyati: 0.00,
    satisFiyati: 2500.00,
    kdvOrani: 20,
    miktar: 999,
    kritikStokMiktari: 0,
    aciklama: 'Özel React & Node.js tabanlı kurumsal yazılım mimarisi'
  },
  {
    id: 'stok-5',
    kod: 'HZ-002',
    ad: 'Bulut Sunucu Yönetimi & Bakım Desteği',
    tip: 'hizmet',
    kategori: 'Danışmanlık',
    birim: 'Saat',
    alisFiyati: 0.00,
    satisFiyati: 1800.00,
    kdvOrani: 20,
    miktar: 999,
    kritikStokMiktari: 0,
    aciklama: 'Aylık sunucu optimizasyonu ve güvenlik takibi'
  }
];

export const ilkFaturalar: Fatura[] = [
  {
    id: 'fat-101',
    faturaNo: 'PNT20260000001',
    faturaTipi: 'satis',
    senaryo: 'e-Fatura',
    cariId: 'cari-1',
    cariUnvan: 'TeknoLojik Çözümler Ltd. Şti.',
    cariVergiNo: '8490192841',
    tarih: '2026-08-01',
    vadeTarihi: '2026-08-20',
    durum: 'bekliyor',
    notlar: 'Banka havalesi ile ödenmesi rica olunur.',
    kalemler: [
      {
        id: 'kalem-1',
        stokId: 'stok-1',
        stokKodu: 'STK-001',
        stokAdi: 'ProBook Ultrabook 16GB i7',
        birim: 'Adet',
        miktar: 1,
        birimFiyat: 38500.00,
        kdvOrani: 20,
        iskontoOrani: 0,
        tevkifatOrani: 0,
        araTutar: 38500.00,
        iskontoTutari: 0,
        kdvTutari: 7700.00,
        tevkifatTutari: 0,
        genelToplam: 46200.00
      },
      {
        id: 'kalem-2',
        stokId: 'stok-2',
        stokKodu: 'STK-002',
        stokAdi: 'Ergonomik Kablosuz Mekanik Klavye',
        birim: 'Adet',
        miktar: 1,
        birimFiyat: 2450.00,
        kdvOrani: 20,
        iskontoOrani: 10,
        tevkifatOrani: 0,
        araTutar: 2450.00,
        iskontoTutari: 245.00,
        kdvTutari: 441.00,
        tevkifatTutari: 0,
        genelToplam: 2646.00
      }
    ],
    araTutar: 40950.00,
    toplamIskonto: 245.00,
    toplamKdv: 8141.00,
    toplamTevkifat: 0,
    genelToplam: 48846.00
  },
  {
    id: 'fat-102',
    faturaNo: 'PNT20260000002',
    faturaTipi: 'satis',
    senaryo: 'e-Arsiv',
    cariId: 'cari-3',
    cariUnvan: 'Zirve Mimarlık & Mühendislik',
    cariVergiNo: '9810293847',
    tarih: '2026-07-28',
    vadeTarihi: '2026-08-15',
    durum: 'odendi',
    notlar: 'Proje 1. Etap Yazılım Bedeli',
    kalemler: [
      {
        id: 'kalem-3',
        stokId: 'stok-4',
        stokKodu: 'HZ-001',
        stokAdi: 'Kurumsal Web Yazılım & Portal Geliştirme',
        birim: 'Saat',
        miktar: 40,
        birimFiyat: 2500.00,
        kdvOrani: 20,
        iskontoOrani: 5,
        tevkifatOrani: 0.5,
        araTutar: 100000.00,
        iskontoTutari: 5000.00,
        kdvTutari: 19000.00,
        tevkifatTutari: 9500.00,
        genelToplam: 104500.00
      }
    ],
    araTutar: 100000.00,
    toplamIskonto: 5000.00,
    toplamKdv: 19000.00,
    toplamTevkifat: 9500.00,
    genelToplam: 104500.00
  },
  {
    id: 'fat-103',
    faturaNo: 'GLB2026991023',
    faturaTipi: 'alis',
    senaryo: 'e-Fatura',
    cariId: 'cari-2',
    cariUnvan: 'Global Donanım ve Tedarik A.Ş.',
    cariVergiNo: '3920194812',
    tarih: '2026-08-03',
    vadeTarihi: '2026-08-25',
    durum: 'bekliyor',
    notlar: 'Donanım Alım Faturası',
    kalemler: [
      {
        id: 'kalem-4',
        stokId: 'stok-3',
        stokKodu: 'STK-003',
        stokAdi: '4K Ultra HD 27" Monitör',
        birim: 'Adet',
        miktar: 3,
        birimFiyat: 7500.00,
        kdvOrani: 20,
        iskontoOrani: 0,
        tevkifatOrani: 0,
        araTutar: 22500.00,
        iskontoTutari: 0,
        kdvTutari: 4500.00,
        tevkifatTutari: 0,
        genelToplam: 27000.00
      }
    ],
    araTutar: 22500.00,
    toplamIskonto: 0,
    toplamKdv: 4500.00,
    toplamTevkifat: 0,
    genelToplam: 27000.00
  }
];

export const ilkKasaIslemleri: KasaIslem[] = [
  {
    id: 'isl-1',
    hesapId: 'hesap-2',
    hesapAdi: 'Garanti BBVA Vadesiz Ticari',
    islemTipi: 'gelir',
    kategori: 'Satış Tahsilatı',
    tutar: 104500.00,
    tarih: '2026-07-29',
    cariId: 'cari-3',
    cariUnvan: 'Zirve Mimarlık & Mühendislik',
    aciklama: 'PNT20260000002 Nolu Fatura Tahsilatı',
    evrakNo: 'EFT-889102'
  },
  {
    id: 'isl-2',
    hesapId: 'hesap-2',
    hesapAdi: 'Garanti BBVA Vadesiz Ticari',
    islemTipi: 'gider',
    kategori: 'Kira Gideri',
    tutar: 35000.00,
    tarih: '2026-08-01',
    aciklama: 'Ağustos 2026 Ofis Kira Ödemesi',
    evrakNo: 'KIRA-0826'
  },
  {
    id: 'isl-3',
    hesapId: 'hesap-1',
    hesapAdi: 'Merkez TL Kasa',
    islemTipi: 'gider',
    kategori: 'Ofis Malzemeleri',
    tutar: 1850.00,
    tarih: '2026-08-04',
    aciklama: 'Kırtasiye ve Mutfak Sarf Malzemeleri Alımı',
    evrakNo: 'FIS-0912'
  },
  {
    id: 'isl-4',
    hesapId: 'hesap-3',
    hesapAdi: 'İş Bankası Şirket Hesabı',
    islemTipi: 'gelir',
    kategori: 'Diğer Gelir',
    tutar: 15000.00,
    tarih: '2026-08-05',
    aciklama: 'Yenilikçi Danışmanlık Avans Ödemesi',
    cariId: 'cari-5',
    cariUnvan: 'Yenilikçi Danışmanlık A.Ş.'
  }
];

export const ilkAylikNakitAkisi: AylikNakitAkisi[] = [
  { ay: 'Ocak', gelir: 125000, gider: 82000 },
  { ay: 'Şubat', gelir: 148000, gider: 91000 },
  { ay: 'Mart', gelir: 192000, gider: 110000 },
  { ay: 'Nisan', gelir: 165000, gider: 98000 },
  { ay: 'Mayıs', gelir: 210000, gider: 125000 },
  { ay: 'Haziran', gelir: 245000, gider: 140000 },
  { ay: 'Temmuz', gelir: 280000, gider: 155000 },
  { ay: 'Ağustos', gelir: 310000, gider: 168000 }
];

export const ilkGelenFaturalar: GelenFatura[] = [
  {
    id: 'gfat-1',
    faturaNo: 'GIB2026000001420',
    ettn: 'e45a8b29-199d-4c32-b712-89021a8f9001',
    tedarikciUnvan: 'Mega Bilgisayar ve Teknoloji A.Ş.',
    tedarikciVkn: '6130492817',
    tarih: '2026-08-08',
    vadeTarihi: '2026-08-25',
    araTutar: 45000.00,
    toplamKdv: 9000.00,
    genelToplam: 54000.00,
    durum: 'bekliyor',
    kalemler: [
      { stokAdi: 'Sunucu Bağlantı Ekipmanı & Switch', miktar: 2, birim: 'Adet', birimFiyat: 22500, kdvOrani: 20, toplam: 54000 }
    ]
  },
  {
    id: 'gfat-2',
    faturaNo: 'GIB2026000008892',
    ettn: 'c9012a44-88fa-41ef-[#12]-77011b9a1002',
    tedarikciUnvan: 'Lojistik Dağıtım & Kargo Hizmetleri Ltd.',
    tedarikciVkn: '4819023719',
    tarih: '2026-08-09',
    vadeTarihi: '2026-08-16',
    araTutar: 6500.00,
    toplamKdv: 1300.00,
    genelToplam: 7800.00,
    durum: 'onaylandi',
    kalemler: [
      { stokAdi: 'Şehir Dışı Sevk Kargo Bedeli', miktar: 1, birim: 'Adet', birimFiyat: 6500, kdvOrani: 20, toplam: 7800 }
    ]
  }
];

export const ilkDepolar: Depo[] = [
  {
    id: 'depo-1',
    kod: 'DEP-01',
    ad: 'Merkez Lojistik Depo',
    sorumluAdSoyad: 'Mehmet Demir',
    sehir: 'İstanbul',
    adres: 'İkitelli OSB Mahallesi 12. Cadde No:45 Başakşehir',
    durum: 'aktif'
  },
  {
    id: 'depo-2',
    kod: 'DEP-02',
    ad: 'Anadolu Yakası Dağıtım Deposu',
    sorumluAdSoyad: 'Selin Kaya',
    sehir: 'İstanbul',
    adres: 'Dudullu Organize Sanayi Bölgesi 2. Cadde No:12 Ümraniye',
    durum: 'aktif'
  }
];

export const ilkDepoTransferleri: DepoTransferFisi[] = [
  {
    id: 'trf-1',
    fiNo: 'TRF2026001',
    cikisDepoId: 'depo-1',
    cikisDepoAdi: 'Merkez Lojistik Depo',
    varisDepoId: 'depo-2',
    varisDepoAdi: 'Anadolu Yakası Dağıtım Deposu',
    tarih: '2026-08-07',
    stokId: 'stok-1',
    stokAdi: 'Kurumsal Web Yazılım & Portal Geliştirme',
    miktar: 5,
    aciklama: 'Şube stok ihtiyacı nakli'
  }
];

export const ilkPersoneller: Personel[] = [
  {
    id: 'prs-1',
    adSoyad: 'Canan Öztürk',
    tckn: '10982374612',
    eposta: 'canan.ozturk@pinatype.com',
    telefon: '+90 (532) 410 99 22',
    gorev: 'Saha Satış',
    maas: 42500,
    iban: 'TR120006200000000109283741',
    isBaslangicTarihi: '2024-03-15',
    primOrani: 3.5,
    durum: 'aktif'
  },
  {
    id: 'prs-2',
    adSoyad: 'Burak Serbest',
    tckn: '28194019283',
    eposta: 'burak.serbest@pinatype.com',
    telefon: '+90 (533) 981 12 44',
    gorev: 'Muhasebe Uzmanı',
    maas: 38000,
    iban: 'TR880006200000000991827364',
    isBaslangicTarihi: '2025-01-10',
    primOrani: 0,
    durum: 'aktif'
  }
];

export const ilkPersonelIslemleri: PersonelIslem[] = [
  {
    id: 'prsi-1',
    personelId: 'prs-1',
    personelAdSoyad: 'Canan Öztürk',
    islemTipi: 'avans_odemesi',
    tutar: 5000,
    tarih: '2026-08-03',
    aciklama: 'Ağustos Ayı Maaş Avansı'
  }
];

export const ilkAcikBankaIslemleri: AcikBankaIslem[] = [
  {
    id: 'abk-1',
    bankaAdi: 'Garanti BBVA',
    hesapIban: 'TR560006200000000101010101',
    islemTarihi: '2026-08-11 09:30',
    gonderenAlanUnvan: 'Kaya İnşaat Malzemeleri Ltd.',
    islemTipi: 'gelir',
    tutar: 28500.00,
    aciklama: 'EFT: 2026/08 Satiş Faturası Tahsilatı',
    durum: 'bekliyor'
  },
  {
    id: 'abk-2',
    bankaAdi: 'Akbank Vadesiz TL',
    hesapIban: 'TR120004600000000202020202',
    islemTarihi: '2026-08-10 14:15',
    gonderenAlanUnvan: 'Türk Telekom A.Ş.',
    islemTipi: 'gider',
    tutar: 3420.00,
    aciklama: 'Otomatik Ödeme: İnternet & Fiber Hat Faturası',
    durum: 'bekliyor'
  }
];

export const ilkSanalPosIslemleri: SanalPosIslem[] = [
  {
    id: 'pos-1',
    faturaId: 'fat-1',
    faturaNo: 'PNT20268819201',
    cariUnvan: 'Kaya İnşaat Malzemeleri Ltd.',
    tutar: 15000.00,
    taksitSayisi: 3,
    kartSahibi: 'Ahmet Kaya',
    tarih: '2026-08-06',
    referansKodu: 'POS99182371',
    durum: 'basarili'
  }
];

export const ilkMutabakatlar: CariMutabakat[] = [
  {
    id: 'mtb-1',
    donem: '2026-08',
    cariId: 'cari-1',
    cariUnvan: 'Kaya İnşaat Malzemeleri Ltd.',
    cariVkn: '5480192837',
    bakiyeTipi: 'alacak',
    bakiye: 45000.00,
    olusturmaTarihi: '2026-08-01',
    durum: 'bekliyor'
  },
  {
    id: 'mtb-2',
    donem: '2026-08',
    cariId: 'cari-2',
    cariUnvan: 'Delta Elektrik & Otomasyon San. Tic. A.Ş.',
    cariVkn: '2891049281',
    bakiyeTipi: 'borc',
    bakiye: 18500.00,
    olusturmaTarihi: '2026-08-01',
    durum: 'mutabik'
  }
];

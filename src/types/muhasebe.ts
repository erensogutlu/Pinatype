// Pinatype Ön Muhasebe Yazılımı - Türkçe Veri Tipleri (TypeScript Interfaces)

export interface Kullanici {
  id: string;
  adSoyad: string;
  eposta: string;
  unvan: string;
  rol: 'yonetici' | 'muhasebeci' | 'depo';
  avatarColor: string;
}

export type CariTipi = 'musteri' | 'tedarikci' | 'hepsi';
export type CariDurumu = 'aktif' | 'pasif';

export interface CariHesap {
  id: string;
  unvan: string;
  tip: CariTipi;
  vergiDairesi: string;
  vergiNoTckn: string;
  telefon: string;
  eposta: string;
  adres: string;
  alacakBakiye: number; // Müşteriden alacağımız tutar
  borcBakiye: number;   // Tedarikçiye olan borç tutarı
  durum: CariDurumu;
  olusturmaTarihi: string;
  subeId?: string;
  eFaturaMukellefiMi?: boolean;
}

export type HesapTürü = 'nakit_kasa' | 'vadesiz_banka' | 'pos_hesabi' | 'kredi_karti';

export interface KasaBankaHesap {
  id: string;
  hesapAdi: string;
  tur: HesapTürü;
  bankaAdi?: string;
  iban?: string;
  bakiye: number;
  paraBirimi: 'TRY' | 'USD' | 'EUR';
  durum: 'aktif' | 'pasif';
}

export type IslemTipi = 'gelir' | 'gider' | 'virman';

export interface KasaIslem {
  id: string;
  hesapId: string;
  hesapAdi: string;
  islemTipi: IslemTipi;
  kategori: string;
  tutar: number;
  tarih: string;
  cariId?: string;
  cariUnvan?: string;
  aciklama: string;
  evrakNo?: string;
}

export type StokTipi = 'urun' | 'hizmet';
export type BirimTipi = 'Adet' | 'KG' | 'Metre' | 'Paket' | 'Saat' | 'Kutu';

export interface StokUrun {
  id: string;
  kod: string;
  ad: string;
  tip: StokTipi;
  kategori: string;
  birim: BirimTipi;
  alisFiyati: number;
  satisFiyati: number;
  kdvOrani: number;
  miktar: number;
  kritikStokMiktari: number;
  aciklama?: string;
  barkod?: string;
  seriNo?: string;
  lotNo?: string;
  skt?: string;
}

export interface FaturaKalemi {
  id: string;
  stokId: string;
  stokKodu: string;
  stokAdi: string;
  birim: BirimTipi;
  miktar: number;
  birimFiyat: number;
  kdvOrani: number;
  iskontoOrani: number;
  tevkifatOrani: number;
  araTutar: number;
  iskontoTutari: number;
  kdvTutari: number;
  tevkifatTutari: number;
  genelToplam: number;
}

export type FaturaTipi = 'satis' | 'alis';
export type FaturaSenaryo = 'e-Fatura' | 'e-Arsiv' | 'Kagit';
export type FaturaDurum = 'odendi' | 'bekliyor' | 'gecikmede' | 'iptal';

export interface Fatura {
  id: string;
  faturaNo: string;
  faturaTipi: FaturaTipi;
  senaryo: FaturaSenaryo;
  cariId: string;
  cariUnvan: string;
  cariVergiNo: string;
  tarih: string;
  vadeTarihi: string;
  kalemler: FaturaKalemi[];
  araTutar: number;
  toplamIskonto: number;
  toplamKdv: number;
  toplamTevkifat: number;
  genelToplam: number;
  durum: FaturaDurum;
  notlar?: string;
}

// FAZ 3 YENİ VERİ TİPLERİ: TEKLİF, İRSALİYE VE TAKSİTLENDİRME

export type TeklifDurum = 'taslak' | 'gonderildi' | 'onaylandi' | 'faturaya_donusturuldu' | 'reddedildi';

export interface Teklif {
  id: string;
  teklifNo: string;
  cariId: string;
  cariUnvan: string;
  tarih: string;
  gecerlilikTarihi: string;
  kalemler: FaturaKalemi[];
  araTutar: number;
  toplamKdv: number;
  genelToplam: number;
  durum: TeklifDurum;
  notlar?: string;
}

export type IrsaliyeDurum = 'hazirlaniyor' | 'yolda' | 'teslim_edildi' | 'faturaya_donusturuldu' | 'iptal';

export interface Irsaliye {
  id: string;
  irsaliyeNo: string;
  cariId: string;
  cariUnvan: string;
  sevkTarihi: string;
  plakaNo: string;
  soforAdSoyad: string;
  teslimatAdresi: string;
  kalemler: {
    id: string;
    stokId: string;
    stokAdi: string;
    birim: BirimTipi;
    miktar: number;
  }[];
  durum: IrsaliyeDurum;
  notlar?: string;
}

export type CekTur = 'alinan' | 'verilen';
export type CekDurum = 'portfoyde' | 'bankada' | 'tahsil_edildi' | 'ciro_edildi' | 'karsiliksiz';

export interface CekSenaryo {
  id: string;
  cekNo: string;
  tur: CekTur;
  kesideci: string;
  alacakliUnvan: string;
  bankaAdi: string;
  tutar: number;
  vadeTarihi: string;
  durum: CekDurum;
  cariId?: string;
  aciklama?: string;
}

export interface DovizKuru {
  USD: number;
  EUR: number;
  GBP: number;
  guncellemeTarihi: string;
}

export interface KarZararRaporu {
  toplamSatisGeliri: number;
  satilanMalinMaliyeti: number;
  brutKar: number;
  faaliyetGiderleri: number;
  netKarZarar: number;
}

export interface KdvRaporu {
  hesaplananKdv391: number;
  indirilecekKdv191: number;
  tevkifatKesintisi: number;
  netOdenecekDevredenKdv: number;
}

export interface CariYaslandirma {
  cariId: string;
  cariUnvan: string;
  gun0_30: number;
  gun31_60: number;
  gun61_90: number;
  gun90Uzeri: number;
  toplamAlacak: number;
}

export interface DashboardOzet {
  toplamGelir: number;
  toplamGider: number;
  netBakiye: number;
  toplamAlacak: number;
  toplamBorc: number;
  toplamStokSayisi: number;
  kritikStokSayisi: number;
  bekleyenFaturaSayisi: number;
  toplamCekPortfoyu: number;
}

export interface AylikNakitAkisi {
  ay: string;
  gelir: number;
  gider: number;
}

// ----------------------------------------------------
// KURUMSAL MODÜL VERİ TİPLERİ (Gelen e-Fatura, Depo, Personel, POS, Mutabakat)
// ----------------------------------------------------

export type GelenFaturaDurum = 'bekliyor' | 'onaylandi' | 'reddedildi';

export interface GelenFatura {
  id: string;
  faturaNo: string;
  ettn: string;
  tedarikciUnvan: string;
  tedarikciVkn: string;
  tarih: string;
  vadeTarihi: string;
  araTutar: number;
  toplamKdv: number;
  genelToplam: number;
  durum: GelenFaturaDurum;
  kalemler: {
    stokAdi: string;
    miktar: number;
    birim: BirimTipi;
    birimFiyat: number;
    kdvOrani: number;
    toplam: number;
  }[];
}

export interface Depo {
  id: string;
  kod: string;
  ad: string;
  sorumluAdSoyad: string;
  sehir: string;
  adres: string;
  durum: 'aktif' | 'pasif';
}

export interface DepoTransferFisi {
  id: string;
  fiNo: string;
  cikisDepoId: string;
  cikisDepoAdi: string;
  varisDepoId: string;
  varisDepoAdi: string;
  tarih: string;
  stokId: string;
  stokAdi: string;
  miktar: number;
  aciklama?: string;
}

export type PersonelGorev = 'Saha Satış' | 'Muhasebe Uzmanı' | 'Depo Sorumlusu' | 'Yönetici' | 'Teknik Destek';

export interface Personel {
  id: string;
  adSoyad: string;
  tckn: string;
  eposta: string;
  telefon: string;
  gorev: PersonelGorev;
  maas: number;
  iban: string;
  isBaslangicTarihi: string;
  primOrani: number; // % Satış Primi
  durum: 'aktif' | 'izinli' | 'ayrildi';
}

export interface PersonelIslem {
  id: string;
  personelId: string;
  personelAdSoyad: string;
  islemTipi: 'maas_tahakkuk' | 'avans_odemesi' | 'harcirah' | 'prim';
  tutar: number;
  tarih: string;
  aciklama: string;
}

export interface AcikBankaIslem {
  id: string;
  bankaAdi: string;
  hesapIban: string;
  islemTarihi: string;
  gonderenAlanUnvan: string;
  islemTipi: 'gelir' | 'gider';
  tutar: number;
  aciklama: string;
  durum: 'bekliyor' | 'islendi';
}

export interface SanalPosIslem {
  id: string;
  faturaId: string;
  faturaNo: string;
  cariUnvan: string;
  tutar: number;
  taksitSayisi: number;
  kartSahibi: string;
  tarih: string;
  referansKodu: string;
  durum: 'basarili' | 'hatali';
}

export type MutabakatDurum = 'bekliyor' | 'mutabik' | 'itirazli';

export interface CariMutabakat {
  id: string;
  donem: string; // Örn: '2026-08'
  cariId: string;
  cariUnvan: string;
  cariVkn: string;
  bakiyeTipi: 'alacak' | 'borc' | 'sifir';
  bakiye: number;
  olusturmaTarihi: string;
  durum: MutabakatDurum;
  itirazNotu?: string;
}

// ----------------------------------------------------
// YENİ Gelişmiş Kurumsal Modül Tipleri (Audit Log, Pazaryeri, Şube, BA-BS, Kur Farkı)
// ----------------------------------------------------

export interface Sube {
  id: string;
  kod: string;
  ad: string;
  sehir: string;
  sorumlu: string;
  durum: 'aktif' | 'pasif';
}

export interface AuditLog {
  id: string;
  kullaniciAd: string;
  rol: string;
  islemTipi: string;
  detay: string;
  tarih: string;
  ipAdres: string;
  imza?: string;
}

export type PazaryeriPlatform = 'Trendyol' | 'Hepsiburada' | 'N11' | 'Amazon TR' | 'Shopify';

export interface PazaryeriSiparis {
  id: string;
  siparisNo: string;
  platform: PazaryeriPlatform;
  aliciAdSoyad: string;
  aliciVknTckn: string;
  tarih: string;
  urunAdi: string;
  miktar: number;
  tutar: number;
  durum: 'yeni' | 'faturasi_kesildi' | 'iptal';
}

export interface BankaEkstre {
  id: string;
  bankaAdi: string;
  islemTarihi: string;
  aciklama: string;
  islemTipi: 'gelir' | 'gider';
  tutar: number;
  iban: string;
  durum: 'aktarildi' | 'bekliyor';
}

export interface FormBaBs {
  cariId: string;
  cariUnvan: string;
  vknTckn: string;
  faturaAdedi: number;
  toplamMatrah: number;
  formTipi: 'BA' | 'BS';
  limitiGectiMi: boolean;
}

export interface KurFarkiHesabi {
  cariId: string;
  cariUnvan: string;
  paraBirimi: 'USD' | 'EUR' | 'GBP';
  dovizBakiye: number;
  kayitliKur: number;
  guncelKur: number;
  kurFarkiTL: number;
  faturaTipi: 'satis' | 'alis'; // Fatura türü (Gelir/Gider Kur Farkı)
}

// ----------------------------------------------------
// İLERİ SEVİYE ERP VERİ TİPLERİ (Üretim BOM, Demirbaş, Masraf Merkezi, Kargo, Abonelik, KVKK)
// ----------------------------------------------------

export interface HammaddeKalemi {
  stokId: string;
  stokKodu?: string;
  stokAdi: string;
  harcanacakMiktar: number;
  birim: BirimTipi;
}

export interface UretimRecetesi {
  id: string;
  receteAdi: string;
  hedefStokId: string;
  hedefStokAdi: string;
  hedefMiktar: number;
  hammaddeKalemleri: HammaddeKalemi[];
  fireOrani: number; // Yüzde (%)
}

export interface Demirbas {
  id: string;
  kod: string;
  ad: string;
  kategori: 'Araç' | 'Bilgisayar' | 'Makine' | 'Mobilya' | 'Diğer';
  alinisTarihi: string;
  alinisFiyati: number;
  amortismanSuresiYil: number; // Ör: 5 Yıl
  birikmisAmortisman: number;
  netDefterDegeri: number;
}

export interface MasrafMerkezi {
  id: string;
  kod: string;
  ad: string;
  sorumlu: string;
  butceTL: number;
  harcananTL: number;
  kalanTL: number;
}

export interface KargoGonderi {
  id: string;
  faturaId: string;
  faturaNo: string;
  aliciUnvan: string;
  kargoFirmasi: 'Yurtiçi Kargo' | 'Aras Kargo' | 'MNG Kargo' | 'Trendyol Express' | 'PTT Kargo';
  takipNo: string;
  desi: number;
  durum: 'hazirlaniyor' | 'yolda' | 'teslim_edildi';
  barkodUrl: string;
}

export interface TekrarlayanFatura {
  id: string;
  sablonAdi: string;
  cariId: string;
  cariUnvan: string;
  periyot: 'Aylık' | '3 Aylık' | '6 Aylık' | 'Yıllık';
  tutar: number;
  sonrekiKesimTarihi: string;
  durum: 'aktif' | 'pasif';
}

export interface KvkkTalebi {
  id: string;
  cariId: string;
  cariUnvan: string;
  vknTckn: string;
  talepTipi: 'anonimlestir' | 'veri_doku_sil' | 'veri_raporu_ver';
  talepTarihi: string;
  durum: 'bekliyor' | 'tamamlandi';
}



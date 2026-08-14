/**
 * Pinatype Ön Muhasebe - Açık Bankacılık MT940 & Canlı Ödeme Linki Simülatörü
 */

export interface DemoBankaEkstre {
  id: string;
  bankaAdi: string;
  islemTarihi: string;
  gonderenAlan: string;
  islemTipi: 'gelir' | 'gider';
  tutar: number;
  aciklama: string;
  iban: string;
  durum: 'bekliyor' | 'islemde';
}

export function demoEkstreUret(): DemoBankaEkstre[] {
  const bugün = new Date().toISOString().split('T')[0];
  return [
    {
      id: `mt940-101`,
      bankaAdi: 'Garanti BBVA',
      islemTarihi: bugün,
      gonderenAlan: 'Teknoloji Marketleri Ltd. Şti.',
      islemTipi: 'gelir',
      tutar: 15400,
      aciklama: 'EFT: 2026-08 FATURA TAHSİLATI PNT-9821',
      iban: 'TR12 0006 2000 0000 1234 5678 90',
      durum: 'bekliyor'
    },
    {
      id: `mt940-102`,
      bankaAdi: 'Türkiye İş Bankası',
      islemTarihi: bugün,
      gonderenAlan: 'Maslak Vergi Dairesi Müdürlüğü',
      islemTipi: 'gider',
      tutar: 2450,
      aciklama: 'OTOMATİK ÖDEME: KDV2 BİLDİRİM ÖDEMESİ',
      iban: 'TR44 0006 4000 0000 9876 5432 10',
      durum: 'bekliyor'
    },
    {
      id: `mt940-103`,
      bankaAdi: 'Akbank',
      islemTarihi: bugün,
      gonderenAlan: 'Lojistik Dağıtım A.Ş.',
      islemTipi: 'gelir',
      tutar: 8750,
      aciklama: 'HAVALE: TEKLİF AVANS ÖDEMESİ',
      iban: 'TR55 0001 5000 0000 5555 4444 33',
      durum: 'bekliyor'
    }
  ];
}

/**
 * Müşteriye SMS/E-posta ile gönderilmek üzere İyzico/PayTR Ödeme Linki oluşturur
 */
export function odemeLinkiUret(cariUnvan: string, tutar: number): string {
  const linkId = Math.random().toString(36).substring(2, 10);
  return `https://pay.pinatype.com.tr/tahsilat/${linkId}?tutar=${tutar}&cari=${encodeURIComponent(cariUnvan)}`;
}

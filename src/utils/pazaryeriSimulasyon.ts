/**
 * Pinatype Ön Muhasebe - Pazaryeri & E-Ticaret Entegrasyon Simülatörü
 */

import { PazaryeriSiparis } from '../types/muhasebe';

export function pazaryeriSiparisleriGetir(): PazaryeriSiparis[] {
  const bugün = new Date().toISOString().split('T')[0];
  return [
    {
      id: 'pz-1001',
      siparisNo: 'TY-89210192',
      platform: 'Trendyol',
      aliciAdSoyad: 'Mehmet Yılmaz',
      aliciVknTckn: '12345678901',
      tarih: bugün,
      urunAdi: 'Kablosuz Oyuncu Faresi',
      miktar: 1,
      tutar: 1450,
      durum: 'yeni'
    },
    {
      id: 'pz-1002',
      siparisNo: 'HB-45210984',
      platform: 'Hepsiburada',
      aliciAdSoyad: 'Ayşe Demir',
      aliciVknTckn: '98765432109',
      tarih: bugün,
      urunAdi: 'Mekanik Klavye RGB',
      miktar: 2,
      tutar: 3200,
      durum: 'yeni'
    },
    {
      id: 'pz-1003',
      siparisNo: 'N11-77120491',
      platform: 'N11',
      aliciAdSoyad: 'Can Polat',
      aliciVknTckn: '55544433322',
      tarih: bugün,
      urunAdi: '27 inç 4K Monitör',
      miktar: 1,
      tutar: 12800,
      durum: 'yeni'
    }
  ];
}

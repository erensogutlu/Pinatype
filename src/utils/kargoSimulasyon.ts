/**
 * Pinatype Ön Muhasebe - Canlı Kargo API Entegrasyon Simülatörü
 */

import { KargoGonderi } from '../types/muhasebe';

export function kargoGonderileriGetir(): KargoGonderi[] {
  return [
    {
      id: 'krg-101',
      faturaId: 'fat-1',
      faturaNo: 'PNT20269812',
      aliciUnvan: 'Aydın Holding A.Ş.',
      kargoFirmasi: 'Yurtiçi Kargo',
      takipNo: 'YK-9812049120',
      desi: 3,
      durum: 'yolda',
      barkodUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=YK-9812049120'
    },
    {
      id: 'krg-102',
      faturaId: 'fat-2',
      faturaNo: 'PNT20269813',
      aliciUnvan: 'Mehmet Yılmaz',
      kargoFirmasi: 'Aras Kargo',
      takipNo: 'AR-7712049182',
      desi: 1,
      durum: 'hazirlaniyor',
      barkodUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=AR-7712049182'
    },
    {
      id: 'krg-103',
      faturaId: 'fat-3',
      faturaNo: 'PNT20269814',
      aliciUnvan: 'Global Dış Ticaret',
      kargoFirmasi: 'Trendyol Express',
      takipNo: 'TEX-5512039128',
      desi: 5,
      durum: 'teslim_edildi',
      barkodUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=TEX-5512039128'
    }
  ];
}

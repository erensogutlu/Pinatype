/**
 * Pinatype Ön Muhasebe - İmalat & Üretim Reçetesi (BOM) Motoru
 */

import { UretimRecetesi, StokUrun } from '../types/muhasebe';

export function varsayilanReceteleriGetir(stoklar: StokUrun[]): UretimRecetesi[] {
  const masaStok = stoklar[0] || { id: 'stok-1', ad: 'Ofis Çalışma Masası' };
  const ayakStok = stoklar[1] || { id: 'stok-2', ad: 'Metal Masa Ayağı' };
  const tablaStok = stoklar[2] || { id: 'stok-3', ad: 'Ahşap Masa Tablası' };

  return [
    {
      id: 'recete-101',
      receteAdi: 'Ofis Masası Üretim Standart Reçetesi',
      hedefStokId: masaStok.id,
      hedefStokAdi: masaStok.ad,
      hedefMiktar: 1,
      hammaddeKalemleri: [
        { stokId: ayakStok.id, stokAdi: 'Metal Masa Ayağı (Siyah)', harcanacakMiktar: 4, birim: 'Adet' },
        { stokId: tablaStok.id, stokAdi: 'Ahşap Meşe Tabla 140x70', harcanacakMiktar: 1, birim: 'Adet' }
      ],
      fireOrani: 2
    }
  ];
}

import * as XLSX from 'xlsx';
import { CariHesap, StokUrun } from '../types/muhasebe';

export interface ImportSonuc<T> {
  basariliKayitlar: T[];
  hataliKayitlar: { satir: number; hata: string; hamVeri: Record<string, any> }[];
  toplamSatir: number;
}

/**
 * Cari veya Stok için örnek Excel (.xlsx) şablonu oluşturup tarayıcıda indirir.
 */
export function ornekSablonIndir(tip: 'cari' | 'stok') {
  if (tip === 'cari') {
    const cariSablonVerisi = [
      {
        'Ünvan / Ad Soyad (*)': 'Örnek Teknoloji A.Ş.',
        'Müşteri / Tedarikçi': 'musteri',
        'Vergi Dairesi': 'Kadıköy',
        'Vergi No / TCKN': '1234567890',
        'Telefon': '+90 532 100 2030',
        'E-Posta': 'muhasebe@ornekteknoloji.com',
        'Adres': 'Bağdat Cad. No:100 Kadıköy/İstanbul',
        'Alacak Bakiye (TL)': 0,
        'Borç Bakiye (TL)': 0
      },
      {
        'Ünvan / Ad Soyad (*)': 'Mega Lojistik Hizmetleri Ltd.',
        'Müşteri / Tedarikçi': 'tedarikci',
        'Vergi Dairesi': 'Beşiktaş',
        'Vergi No / TCKN': '9876543210',
        'Telefon': '+90 212 400 5060',
        'E-Posta': 'info@megalojistik.com',
        'Adres': 'Levent Mah. No:44 Beşiktaş/İstanbul',
        'Alacak Bakiye (TL)': 0,
        'Borç Bakiye (TL)': 15000
      }
    ];

    const ws = XLSX.utils.json_to_sheet(cariSablonVerisi);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Cari_Sablon');
    XLSX.writeFile(wb, 'pinatype_cari_aktarim_sablonu.xlsx');
  } else {
    const stokSablonVerisi = [
      {
        'Stok Kodu (*)': 'STK-001',
        'Ürün / Hizmet Adı (*)': 'Ergonomik Kablosuz Klavye',
        'Tip (urun/hizmet)': 'urun',
        'Kategori': 'Elektronik & Çevre Birimleri',
        'Birim': 'Adet',
        'Alış Fiyatı (TL)': 750,
        'Satış Fiyatı (TL)': 1200,
        'KDV Oranı (%)': 20,
        'Mevcut Stok Miktarı': 45,
        'Kritik Stok Sınırı': 10,
        'Açıklama': 'Mekanik RGB Bluetooth Klavye'
      },
      {
        'Stok Kodu (*)': 'HZM-002',
        'Ürün / Hizmet Adı (*)': 'Yıllık Yazılım Destek Paketi',
        'Tip (urun/hizmet)': 'hizmet',
        'Kategori': 'Yazılım & Danışmanlık',
        'Birim': 'Adet',
        'Alış Fiyatı (TL)': 0,
        'Satış Fiyatı (TL)': 15000,
        'KDV Oranı (%)': 20,
        'Mevcut Stok Miktarı': 999,
        'Kritik Stok Sınırı': 0,
        'Açıklama': '7/24 Teknik Danışmanlık Hizmeti'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(stokSablonVerisi);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Stok_Sablon');
    XLSX.writeFile(wb, 'pinatype_stok_aktarim_sablonu.xlsx');
  }
}

/**
 * Yüklenen Excel veya CSV dosyasını okuyup Cari Hesap listesine dönüştürür.
 */
export async function cariExcelCozumle(dosya: File): Promise<ImportSonuc<Partial<CariHesap> & { unvan: string }>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet);

        const basariliKayitlar: (Partial<CariHesap> & { unvan: string })[] = [];
        const hataliKayitlar: { satir: number; hata: string; hamVeri: Record<string, any> }[] = [];

        rawRows.forEach((row, index) => {
          const satirNo = index + 2; // Excel başlık satırından sonra
          const unvan = (row['Ünvan / Ad Soyad (*)'] || row['Ünvan'] || row['Unvan'] || row['Ad Soyad'] || row['unvan'] || '').toString().trim();

          if (!unvan) {
            hataliKayitlar.push({
              satir: satirNo,
              hata: 'Firma Ünvanı / Ad Soyad alanı boş olamaz.',
              hamVeri: row
            });
            return;
          }

          const tipRaw = (row['Müşteri / Tedarikçi'] || row['Tip'] || row['tip'] || 'musteri').toString().toLowerCase();
          const tip: 'musteri' | 'tedarikci' = tipRaw.includes('tedarik') ? 'tedarikci' : 'musteri';

          const vergiNoTckn = (row['Vergi No / TCKN'] || row['Vergi No'] || row['TCKN'] || row['vergiNoTckn'] || '').toString().trim();
          const vergiDairesi = (row['Vergi Dairesi'] || row['vergiDairesi'] || '').toString().trim();
          const telefon = (row['Telefon'] || row['telefon'] || '').toString().trim();
          const eposta = (row['E-Posta'] || row['Eposta'] || row['eposta'] || '').toString().trim();
          const adres = (row['Adres'] || row['adres'] || '').toString().trim();

          const alacakBakiye = Number(row['Alacak Bakiye (TL)'] || row['Alacak Bakiye'] || row['alacakBakiye']) || 0;
          const borcBakiye = Number(row['Borç Bakiye (TL)'] || row['Borç Bakiye'] || row['borcBakiye']) || 0;

          basariliKayitlar.push({
            unvan,
            tip,
            vergiDairesi,
            vergiNoTckn,
            telefon,
            eposta,
            adres,
            alacakBakiye,
            borcBakiye,
            durum: 'aktif'
          });
        });

        resolve({
          basariliKayitlar,
          hataliKayitlar,
          toplamSatir: rawRows.length
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsArrayBuffer(dosya);
  });
}

/**
 * Yüklenen Excel veya CSV dosyasını okuyup Stok / Ürün listesine dönüştürür.
 */
export async function stokExcelCozumle(dosya: File): Promise<ImportSonuc<Partial<StokUrun> & { ad: string }>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet);

        const basariliKayitlar: (Partial<StokUrun> & { ad: string })[] = [];
        const hataliKayitlar: { satir: number; hata: string; hamVeri: Record<string, any> }[] = [];

        rawRows.forEach((row, index) => {
          const satirNo = index + 2;
          const ad = (row['Ürün / Hizmet Adı (*)'] || row['Ürün Adı'] || row['Ad'] || row['ad'] || '').toString().trim();

          if (!ad) {
            hataliKayitlar.push({
              satir: satirNo,
              hata: 'Ürün/Hizmet Adı alanı boş bırakılamaz.',
              hamVeri: row
            });
            return;
          }

          const kod = (row['Stok Kodu (*)'] || row['Stok Kodu'] || row['Kod'] || row['kod'] || `STK-${Math.floor(100 + Math.random() * 900)}`).toString().trim();
          const tipRaw = (row['Tip (urun/hizmet)'] || row['Tip'] || row['tip'] || 'urun').toString().toLowerCase();
          const tip: 'urun' | 'hizmet' = tipRaw.includes('hizmet') ? 'hizmet' : 'urun';

          const kategori = (row['Kategori'] || row['kategori'] || 'Genel').toString().trim();
          const birim = (row['Birim'] || row['birim'] || 'Adet').toString().trim();

          const alisFiyati = Number(row['Alış Fiyatı (TL)'] || row['Alış Fiyatı'] || row['alisFiyati']) || 0;
          const satisFiyati = Number(row['Satış Fiyatı (TL)'] || row['Satış Fiyatı'] || row['satisFiyati']) || 0;
          const kdvOrani = Number(row['KDV Oranı (%)'] || row['KDV Oranı'] || row['kdvOrani']) || 20;
          const miktar = Number(row['Mevcut Stok Miktarı'] || row['Miktar'] || row['miktar']) || 0;
          const kritikStokMiktari = Number(row['Kritik Stok Sınırı'] || row['Kritik Stok'] || row['kritikStokMiktari']) || 5;
          const aciklama = (row['Açıklama'] || row['aciklama'] || '').toString().trim();

          basariliKayitlar.push({
            kod,
            ad,
            tip,
            kategori,
            birim,
            alisFiyati,
            satisFiyati,
            kdvOrani,
            miktar,
            kritikStokMiktari,
            aciklama
          });
        });

        resolve({
          basariliKayitlar,
          hataliKayitlar,
          toplamSatir: rawRows.length
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsArrayBuffer(dosya);
  });
}

/**
 * Pinatype Ön Muhasebe - GİB e-Fatura Entegratör & Mükellef Sorgulama Simülatörü
 */

export interface EFaturaMukellefSonuc {
  vkn: string;
  unvan: string;
  eFaturaMukellefiMi: boolean;
  senaryo: 'e-Fatura' | 'e-Arsiv';
  gibKayitTarihi?: string;
  postaKutusuEtiketi?: string;
}

// Bilinen Demo e-Fatura Mükellefleri Veritabanı (GİB Simülasyonu)
const DEMO_GIB_MUKELLEFLERI: Record<string, EFaturaMukellefSonuc> = {
  '8720194821': { vkn: '8720194821', unvan: 'Pinatype Bilişim ve Yazılım A.Ş.', eFaturaMukellefiMi: true, senaryo: 'e-Fatura', gibKayitTarihi: '2021-01-15', postaKutusuEtiketi: 'defaultpk@pinatype.com.tr' },
  '1234567890': { vkn: '1234567890', unvan: 'Teknoloji Marketleri Pazarlama Ltd.', eFaturaMukellefiMi: true, senaryo: 'e-Fatura', gibKayitTarihi: '2020-05-10', postaKutusuEtiketi: 'pk@teknolojimarket.com.tr' },
  '9876543210': { vkn: '9876543210', unvan: 'Lojistik Dağıtım Hizmetleri A.Ş.', eFaturaMukellefiMi: true, senaryo: 'e-Fatura', gibKayitTarihi: '2019-11-20', postaKutusuEtiketi: 'gib@lojistik.com.tr' },
  '11111111111': { vkn: '11111111111', unvan: 'Ahmet Yılmaz (Şahıs Şirketi)', eFaturaMukellefiMi: false, senaryo: 'e-Arsiv' }
};

/**
 * GİB Canlı Portalından VKN/TCKN ile e-Fatura Mükelleflik Sorgulama Simülasyonu
 */
export function gibMukellefSorgula(vknTckn: string): EFaturaMukellefSonuc {
  const temiz = vknTckn.replace(/\D/g, '');
  if (DEMO_GIB_MUKELLEFLERI[temiz]) {
    return DEMO_GIB_MUKELLEFLERI[temiz];
  }

  // VKN çift sayı ile bitiyorsa e-Fatura, tek ile bitiyorsa e-Arşiv olarak simüle et
  const sonRakam = parseInt(temiz.slice(-1)) || 0;
  const eFaturaMi = sonRakam % 2 === 0;

  return {
    vkn: temiz,
    unvan: `Sorgulanan Firma (${temiz})`,
    eFaturaMukellefiMi: eFaturaMi,
    senaryo: eFaturaMi ? 'e-Fatura' : 'e-Arsiv',
    gibKayitTarihi: eFaturaMi ? '2022-03-01' : undefined,
    postaKutusuEtiketi: eFaturaMi ? `pk@firma${temiz}.com.tr` : undefined
  };
}

/**
 * GİB Standartlarında ETTN (Evrensel Tekil Tanımlama Numarası - UUID v4) Üretir
 */
export function ettnUret(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * e-Fatura GİB Zarf Gönderim & İmzalanmasını Simüle Eder
 */
export async function gibZarfGonderSimuleEt(faturaNo: string): Promise<{ success: boolean; ettn: string; zarfId: string; mesaj: string; durumKodu: number }> {
  await new Promise(resolve => setTimeout(resolve, 800)); // 800ms Ağ Simülasyonu
  const ettn = ettnUret();
  const zarfId = `ZRF2026${Math.floor(10000000 + Math.random() * 90000000)}`;

  return {
    success: true,
    ettn,
    zarfId,
    mesaj: 'Zarf GİB Özel Entegratör Portalı Tarafından İmzalandı ve GİB Portalına 1300 Kod Modunda Başarıyla İletildi.',
    durumKodu: 1300
  };
}

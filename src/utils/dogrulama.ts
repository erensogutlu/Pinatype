/**
 * Pinatype Ön Muhasebe - Doğrulama ve Maskeleme Yardımcıları
 */

/**
 * Türkiye VKN (Vergi Kimlik Numarası - 10 Haneli) Algoritma Doğrulaması
 */
export function vknDogrula(vkn: string): boolean {
  const temizVKN = vkn.replace(/\D/g, '');
  if (temizVKN.length !== 10) return false;

  const haneler = temizVKN.split('').map(Number);
  let toplam = 0;

  for (let i = 0; i < 9; i++) {
    let v1 = (haneler[i] + (9 - i)) % 10;
    let v2 = (v1 * Math.pow(2, 9 - i)) % 9;
    if (v1 !== 0 && v2 === 0) v2 = 9;
    toplam += v2;
  }

  const sonHaneHesaplanan = (10 - (toplam % 10)) % 10;
  return sonHaneHesaplanan === haneler[9];
}

/**
 * Türkiye TCKN (T.C. Kimlik Numarası - 11 Haneli) Algoritma Doğrulaması
 */
export function tcknDogrula(tckn: string): boolean {
  const temizTCKN = tckn.replace(/\D/g, '');
  if (temizTCKN.length !== 11) return false;
  if (temizTCKN[0] === '0') return false;

  const h = temizTCKN.split('').map(Number);

  const tekler = h[0] + h[2] + h[4] + h[6] + h[8];
  const ciftler = h[1] + h[3] + h[5] + h[7];

  const hane10 = ((tekler * 7) - ciftler) % 10;
  if (hane10 !== h[9]) return false;

  const toplam10 = h.slice(0, 10).reduce((acc, curr) => acc + curr, 0);
  const hane11 = toplam10 % 10;
  return hane11 === h[10];
}

/**
 * Girdi Metninin VKN veya TCKN Kurallarına Uygunluğunu Kontrol Eder
 */
export function vknVeyaTcknGeçerliMi(deger: string): { gecerli: boolean; tip: 'VKN' | 'TCKN' | 'Bilinmiyor' } {
  const temiz = deger.replace(/\D/g, '');
  if (temiz.length === 10) {
    return { gecerli: vknDogrula(temiz), tip: 'VKN' };
  }
  if (temiz.length === 11) {
    return { gecerli: tcknDogrula(temiz), tip: 'TCKN' };
  }
  return { gecerli: false, tip: 'Bilinmiyor' };
}

/**
 * IBAN Formatlama Maskesi (TRXX XXXX XXXX XXXX XXXX XXXX XX)
 */
export function ibanFormatla(deger: string): string {
  const temiz = deger.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let sonuic = temiz;
  if (!sonuic.startsWith('TR') && sonuic.length > 0) {
    sonuic = 'TR' + sonuic;
  }
  const kesitler = sonuic.substring(0, 26).match(/.{1,4}/g);
  return kesitler ? kesitler.join(' ') : sonuic;
}

/**
 * Telefon Numarası Formatlama Maskesi (+90 5XX XXX XX XX)
 */
export function telefonFormatla(deger: string): string {
  const rakamlar = deger.replace(/\D/g, '');
  let tel = rakamlar;
  if (tel.startsWith('90')) tel = tel.substring(2);
  if (tel.startsWith('0')) tel = tel.substring(1);
  tel = tel.substring(0, 10);

  if (tel.length === 0) return '';
  if (tel.length <= 3) return `+90 (${tel}`;
  if (tel.length <= 6) return `+90 (${tel.substring(0, 3)}) ${tel.substring(3)}`;
  if (tel.length <= 8) return `+90 (${tel.substring(0, 3)}) ${tel.substring(3, 6)} ${tel.substring(6)}`;
  return `+90 (${tel.substring(0, 3)}) ${tel.substring(3, 6)} ${tel.substring(6, 8)} ${tel.substring(8)}`;
}

/**
 * GİB UBL-TR 2.1 e-Fatura XML Formatı Oluşturucu
 */
export function gibUblXmlOlustur(fatura: any): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>
  <cbc:ProfileID>TEMELARAPROFILE</cbc:ProfileID>
  <cbc:ID>${fatura.faturaNo}</cbc:ID>
  <cbc:CopyIndicator>false</cbc:CopyIndicator>
  <cbc:UUID>${fatura.id || 'PNT-UUID-' + Date.now()}</cbc:UUID>
  <cbc:IssueDate>${fatura.tarih}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cbc:WebsiteURI>https://www.pinatype.com.tr</cbc:WebsiteURI>
      <cac:PartyName><cbc:Name>Pinatype Bilişim ve Yazılım Teknolojileri A.Ş.</cbc:Name></cac:PartyName>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${fatura.cariUnvan}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${fatura.cariVergiNo || '1111111111'}</cbc:CompanyID>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="TRY">${fatura.toplamKdv}</cbc:TaxAmount>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="TRY">${fatura.araTutar}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="TRY">${fatura.araTutar}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="TRY">${fatura.genelToplam}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="TRY">${fatura.genelToplam}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</Invoice>`;
}

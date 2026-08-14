/**
 * Pinatype Ön Muhasebe - İstemci Tarafı Güvenlik, Veri Bütünlüğü ve Sanitizasyon Kütüphanesi
 */

/**
 * Metin içerisindeki tehlikeli HTML etiketlerini ve XSS girişimlerini temizler
 */
export function xssTemizle(girdi: string): string {
  if (!girdi || typeof girdi !== 'string') return '';
  return girdi
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/\0/g, ''); // Null byte injection engeli
}

/**
 * Prototype pollution'a karşı korumalı ve güvenli JSON Parse işlemi
 */
export function guvenliJsonParse<T = any>(jsonString: string | null, varsayilanDeger: T): T {
  if (!jsonString) return varsayilanDeger;
  try {
    const parseEdilmis = JSON.parse(jsonString, (anahtar, deger) => {
      if (anahtar === '__proto__' || anahtar === 'constructor' || anahtar === 'prototype') {
        return undefined;
      }
      return deger;
    });
    return (parseEdilmis !== null && parseEdilmis !== undefined) ? parseEdilmis : varsayilanDeger;
  } catch (hata) {
    console.warn('[GÜVENLİK] Bozuk veya şüpheli JSON verisi yakalandı:', hata);
    return varsayilanDeger;
  }
}

/**
 * Veri bütünlüğünü doğrulamak için basit ve hızlı 32-bit/SHA esinli hash üretir (FNV-1a 64-bit tabanlı hex digest)
 */
export function veriHashHesapla(veri: any): string {
  try {
    const jsonStr = typeof veri === 'string' ? veri : JSON.stringify(veri);
    let h1 = 0xdeadbeef ^ 0;
    let h2 = 0x41c6ce57 ^ 0;
    
    for (let i = 0; i < jsonStr.length; i++) {
      const ch = jsonStr.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    
    const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    return `PNT-SIG-${hex.padStart(16, '0').toUpperCase()}`;
  } catch {
    return `PNT-SIG-${Date.now().toString(16).toUpperCase()}`;
  }
}

/**
 * Hassas finansal verileri (VKN, TCKN, IBAN) arayüzde güvenli maskelemek için yardımcı fonksiyon
 */
export function hassasVeriMaskele(deger: string, tip: 'vkn' | 'tckn' | 'iban' | 'telefon'): string {
  if (!deger) return '';
  const temiz = deger.replace(/\s+/g, '');
  
  if (tip === 'iban') {
    if (temiz.length < 10) return deger;
    return `${temiz.substring(0, 4)} **** **** **** ${temiz.substring(temiz.length - 4)}`;
  }
  
  if (tip === 'tckn' || tip === 'vkn') {
    if (temiz.length < 6) return deger;
    return `${temiz.substring(0, 3)}****${temiz.substring(temiz.length - 2)}`;
  }
  
  if (tip === 'telefon') {
    if (temiz.length < 7) return deger;
    return `${temiz.substring(0, 4)} *** ** ${temiz.substring(temiz.length - 2)}`;
  }
  
  return deger;
}

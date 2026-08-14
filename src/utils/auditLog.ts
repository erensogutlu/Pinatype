/**
 * Pinatype Ön Muhasebe - Sistem İşlem Günlüğü (Audit Log) & Bütünlük Doğrulama
 */

import { AuditLog } from '../types/muhasebe';
import { guvenliJsonParse, veriHashHesapla } from './guvenlik';

const AUDIT_STORAGE_KEY = 'pinatype_audit_logs';

const BASLANGIC_LOGLARI: AuditLog[] = [
  {
    id: 'log-101',
    kullaniciAd: 'Ahmet Yılmaz',
    rol: 'Yönetici',
    islemTipi: 'FATURA_KESILDI',
    detay: 'Fatura PNT20269812 kesildi (Tutar: ₺12.450,00)',
    tarih: new Date().toISOString().replace('T', ' ').substring(0, 16),
    ipAdres: '192.168.1.45',
    imza: 'PNT-SIG-E9F10A4B89C2D3E1'
  },
  {
    id: 'log-102',
    kullaniciAd: 'Ayşe Kaya',
    rol: 'Muhasebeci',
    islemTipi: 'GIB_GONDERIM',
    detay: 'Fatura GİB Portalına İmzalanarak Gönderildi (ETTN: a82f9102)',
    tarih: new Date().toISOString().replace('T', ' ').substring(0, 16),
    ipAdres: '192.168.1.12',
    imza: 'PNT-SIG-7B8C4A9D3F1E5E2A'
  }
];

export function getAuditLogs(): AuditLog[] {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    return guvenliJsonParse<AuditLog[]>(raw, BASLANGIC_LOGLARI);
  } catch {
    return BASLANGIC_LOGLARI;
  }
}

export function logKaydet(islemTipi: string, detay: string, kullaniciAd = 'Ahmet Yılmaz', rol = 'Yönetici'): void {
  try {
    const mevcut = getAuditLogs();
    const tarih = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const logId = `log-${Date.now()}`;
    const ipAdres = '127.0.0.1 (Yerel İstemci)';

    const imza = veriHashHesapla({
      id: logId,
      kullaniciAd,
      rol,
      islemTipi,
      detay,
      tarih
    });

    const yeniLog: AuditLog = {
      id: logId,
      kullaniciAd,
      rol,
      islemTipi,
      detay,
      tarih,
      ipAdres,
      imza
    };

    const guncel = [yeniLog, ...mevcut.slice(0, 99)]; // Son 100 işlem kaydını sakla
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(guncel));
  } catch (err) {
    console.warn('[GÜVENLİK] Denetim günlüğü yazılamadı:', err);
  }
}

/**
 * Denetim günlüğünü resmi CSV/JSON formatında indirir
 */
export function denetimGunluguIndir(): void {
  const loglar = getAuditLogs();
  const jsonStr = JSON.stringify({
    baslik: 'Pinatype Mali Denetim ve Güvenlik Günlüğü',
    ihracTarihi: new Date().toISOString(),
    toplamKayit: loglar.length,
    kayitlar: loglar
  }, null, 2);

  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Pinatype_Mali_Denetim_Gunlugu_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

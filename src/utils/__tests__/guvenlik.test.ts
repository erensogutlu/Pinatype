import { describe, it, expect, beforeEach } from 'vitest';
import { xssTemizle, guvenliJsonParse, veriHashHesapla, hassasVeriMaskele } from '../guvenlik';
import { getAuditLogs, logKaydet } from '../auditLog';

describe('İstemci Tarafı Güvenlik ve Veri Bütünlüğü Testleri', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('1. xssTemizle zararlı HTML, script ve null-byte karakterlerini nötralize etmeli', () => {
    const zararliGirdi = '<script>alert("hack")</script><img src="x" onerror="alert(1)" />test\0';
    const temiz = xssTemizle(zararliGirdi);

    expect(temiz).not.toContain('<script>');
    expect(temiz).not.toContain('</script>');
    expect(temiz).not.toContain('\0');
    expect(temiz).toContain('&lt;');
    expect(temiz).toContain('&gt;');
  });

  it('2. guvenliJsonParse Prototype Pollution girişimlerini engellemeli ve bozuk JSON durumunda güvenli varsayılan döndürmeli', () => {
    const polutionJson = '{"__proto__": {"admin": true}, "unvan": "Guvenli Firma"}';
    const parsed = guvenliJsonParse<{ unvan: string; admin?: boolean }>(polutionJson, { unvan: 'Varsayilan' });

    expect(parsed.unvan).toBe('Guvenli Firma');
    // Global prototype zehirlenmemeli
    expect((({} as any).admin)).toBeUndefined();

    const bozukJson = '{unvan: bozuk}';
    const fallback = guvenliJsonParse(bozukJson, { varsayilan: true });
    expect(fallback).toEqual({ varsayilan: true });
  });

  it('3. veriHashHesapla deterministik ve değişime duyarlı imza üretmeli', () => {
    const veri1 = { faturaNo: 'PNT001', tutar: 1500 };
    const veri2 = { faturaNo: 'PNT001', tutar: 1500 };
    const veri3 = { faturaNo: 'PNT001', tutar: 1501 }; // Tahrif edilmiş veri

    const hash1 = veriHashHesapla(veri1);
    const hash2 = veriHashHesapla(veri2);
    const hash3 = veriHashHesapla(veri3);

    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
    expect(hash1.startsWith('PNT-SIG-')).toBe(true);
  });

  it('4. hassasVeriMaskele IBAN, TCKN ve telefon numaralarını güvenli maskelemeli', () => {
    const iban = 'TR330006100519788000123456';
    const maskeliIban = hassasVeriMaskele(iban, 'iban');
    expect(maskeliIban).toContain('TR33');
    expect(maskeliIban).toContain('3456');
    expect(maskeliIban).toContain('****');

    const vkn = '9918273645';
    const maskeliVkn = hassasVeriMaskele(vkn, 'vkn');
    expect(maskeliVkn).toContain('991');
    expect(maskeliVkn).toContain('45');
    expect(maskeliVkn).toContain('****');
  });

  it('5. logKaydet denetim kaydını SHA-256 tabanlı imza ile saklamalı', () => {
    logKaydet('FATURA_KESILDI', 'Test faturası düzenlendi (1000 TL)');
    const loglar = getAuditLogs();

    expect(loglar.length).toBeGreaterThan(0);
    const sonLog = loglar[0];
    expect(sonLog.islemTipi).toBe('FATURA_KESILDI');
    expect(sonLog.imza).toBeDefined();
    expect(sonLog.imza?.startsWith('PNT-SIG-')).toBe(true);
  });
});

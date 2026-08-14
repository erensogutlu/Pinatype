/**
 * Pinatype Ön Muhasebe - Backend API Senkronizasyon Servisi
 * Sunucu bağlantısı mevcutsa verileri Express REST API'ye iletir.
 * Sunucu çevrimdışıysa sessizce başarsız olup LocalStorage moduna düşer.
 */

import type { CariHesap, KasaIslem, StokUrun, Fatura } from '../types/muhasebe';

const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, '');
export const API_BASE = envUrl
  ? (envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`)
  : '/api';


export const apiService = {
  /**
   * Sunucu erişilebilirlik kontrolü
   */
  async isServerOnline(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/dashboard`, { method: 'HEAD' });
      return res.ok;
    } catch {
      return false;
    }
  },

  // Cari Hesaplar
  async cariEkle(cariData: Partial<CariHesap>): Promise<CariHesap | null> {
    try {
      const res = await fetch(`${API_BASE}/cari-hesaplar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cariData)
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  async cariSil(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/cari-hesaplar/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return false;
    }
  },

  // Kasa / Banka
  async kasaIslemiEkle(islemData: any): Promise<{ islem: KasaIslem } | null> {
    try {
      const res = await fetch(`${API_BASE}/kasa-banka/islem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(islemData)
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  // Stoklar
  async stokEkle(stokData: Partial<StokUrun>): Promise<StokUrun | null> {
    try {
      const res = await fetch(`${API_BASE}/stoklar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stokData)
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  // Faturalar
  async faturaEkle(faturaData: Partial<Fatura>): Promise<Fatura | null> {
    try {
      const res = await fetch(`${API_BASE}/faturalar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(faturaData)
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
};

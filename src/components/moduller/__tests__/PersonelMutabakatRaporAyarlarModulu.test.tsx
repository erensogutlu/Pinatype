import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MuhasebeProvider } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { PersonelModulu } from '../personel/PersonelModulu';
import { MutabakatModulu } from '../mutabakat/MutabakatModulu';
import { RaporlarModulu } from '../raporlar/RaporlarModulu';
import { AyarlarModulu } from '../ayarlar/AyarlarModulu';

const renderWrapper = (ui: React.ReactElement) => {
  return render(
    <ToastProvider>
      <MuhasebeProvider>{ui}</MuhasebeProvider>
    </ToastProvider>
  );
};

describe('PersonelModulu, MutabakatModulu, RaporlarModulu & AyarlarModulu UI Tests', () => {
  describe('PersonelModulu', () => {
    it('Personel listesini ve personel ekleme modalını render etmeli', () => {
      renderWrapper(<PersonelModulu />);

      expect(screen.getByText(/Personel, Maaş Bordro & Prim Yönetimi/i)).toBeInTheDocument();

      fireEvent.click(screen.getByText('Yeni Personel Kaydet'));

      expect(screen.getByText(/Yeni Personel Kartı Oluştur/i)).toBeInTheDocument();
    });
  });

  describe('MutabakatModulu', () => {
    it('Cari mutabakat listesini ve yeni mutabakat modalını render etmeli', () => {
      renderWrapper(<MutabakatModulu />);

      expect(screen.getByText(/Cari Bakiye Mutabakat Yönetimi/i)).toBeInTheDocument();

      fireEvent.click(screen.getByText('Yeni Mutabakat Mektubu Oluştur'));

      expect(screen.getByText(/Yeni Cari Mutabakat Mektubu/i)).toBeInTheDocument();
    });
  });

  describe('RaporlarModulu', () => {
    it('Finansal rapor sekmelerini (Kar/Zarar, KDV, Cari Yaşlandırma) ve özetlerini render etmeli', () => {
      renderWrapper(<RaporlarModulu />);

      expect(screen.getByText(/Finansal Raporlar & Analitik Merkezi/i)).toBeInTheDocument();
      expect(screen.getByText(/Dönemsel Gelir-Gider & Kar-Zarar Özeti/i)).toBeInTheDocument();
      expect(screen.getAllByText(/KDV 1 Beyanname Özeti/i).length).toBeGreaterThan(0);
      expect(screen.getByText('Cari Yaşlandırma Raporu')).toBeInTheDocument();
    });
  });

  describe('AyarlarModulu', () => {
    it('Firma profili, vergi daireleri ve e-Dönüşüm entegrasyonu ayarlarını render etmeli', () => {
      renderWrapper(<AyarlarModulu />);

      expect(screen.getByText('Firma Ayarları')).toBeInTheDocument();
      expect(screen.getByText('Resmi Firma ve Fatura Başlık Bilgileri')).toBeInTheDocument();
      expect(screen.getByText('Firma Bilgilerini Kaydet')).toBeInTheDocument();
    });
  });
});

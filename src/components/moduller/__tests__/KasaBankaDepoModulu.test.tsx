import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MuhasebeProvider } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { KasaModulu } from '../kasa/KasaModulu';
import { BankaPosModulu } from '../banka/BankaPosModulu';
import { DepoModulu } from '../depo/DepoModulu';

const renderWrapper = (ui: React.ReactElement) => {
  return render(
    <ToastProvider>
      <MuhasebeProvider>{ui}</MuhasebeProvider>
    </ToastProvider>
  );
};

describe('KasaModulu, BankaPosModulu & DepoModulu UI Tests', () => {
  describe('KasaModulu', () => {
    it('Kasa & banka hesapları listesini ve işlem ekleme modalını render etmeli', () => {
      renderWrapper(<KasaModulu />);

      expect(screen.getByText(/Kasa ve Banka Takibi/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('İşlem açıklaması, cari veya kategori ara...')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Yeni Finansal İşlem Ekle'));

      expect(screen.getAllByText(/Yeni Finansal İşlem Ekle/i).length).toBeGreaterThan(1);
    });
  });

  describe('BankaPosModulu', () => {
    it('Banka hesapları, POS terminalleri ve açık hesapları render etmeli', () => {
      renderWrapper(<BankaPosModulu />);

      expect(screen.getByText(/Açık Bankacılık & Sanal POS Tahsilat/i)).toBeInTheDocument();
    });
  });

  describe('DepoModulu', () => {
    it('Depo listesini ve depolar arası transfer modallarını render etmeli', () => {
      renderWrapper(<DepoModulu />);

      expect(screen.getByText(/Çoklu Depo & Şube Transfer Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByText('Depo Transfer Fişi Kes')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Depo Transfer Fişi Kes'));

      expect(screen.getByText(/Depolar Arası Stok Transfer Fişi/i)).toBeInTheDocument();
    });
  });
});

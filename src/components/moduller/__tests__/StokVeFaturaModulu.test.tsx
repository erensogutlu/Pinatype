import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MuhasebeProvider } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { StokModulu } from '../stok/StokModulu';
import { FaturaModulu } from '../fatura/FaturaModulu';
import { GelenFaturaModulu } from '../fatura/GelenFaturaModulu';

const renderWrapper = (ui: React.ReactElement) => {
  return render(
    <ToastProvider>
      <MuhasebeProvider>{ui}</MuhasebeProvider>
    </ToastProvider>
  );
};

describe('StokModulu, FaturaModulu & GelenFaturaModulu UI Tests', () => {
  describe('StokModulu', () => {
    it('Stok ve hizmet listesini ve yeni ürün ekleme modalını render etmeli', () => {
      renderWrapper(<StokModulu />);

      expect(screen.getByText(/Stok Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Ürün adı, SKU veya kategori ara...')).toBeInTheDocument();

      // Yeni ürün modalı
      const yeniUrunBtn = screen.getByText('Yeni Ürün / Hizmet Kartı');
      fireEvent.click(yeniUrunBtn);

      expect(screen.getAllByText(/Yeni Ürün \/ Hizmet Kartı/i).length).toBeGreaterThan(1);
    });
  });

  describe('FaturaModulu', () => {
    it('Satış & alış faturaları tablosunu, filtre butonlarını ve yeni fatura modalını render etmeli', () => {
      renderWrapper(<FaturaModulu />);

      expect(screen.getByText(/e-Fatura & Fatura Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Fatura No veya Cari Unvan ara...')).toBeInTheDocument();

      // Fatura oluşturma modalını aç
      fireEvent.click(screen.getByText('Yeni Fatura Oluştur'));

      expect(screen.getByText(/Yeni Satış \(Giden\) Faturası Kes/i)).toBeInTheDocument();
    });
  });

  describe('GelenFaturaModulu', () => {
    it('Gelen faturalar listesini ve GİB entegrasyon göstergesini render etmeli', () => {
      renderWrapper(<GelenFaturaModulu />);

      expect(screen.getByText(/Gelen e-Faturalar \(GİB Kutusu\)/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Tedarikçi adı, VKN veya fatura no...')).toBeInTheDocument();
    });
  });
});

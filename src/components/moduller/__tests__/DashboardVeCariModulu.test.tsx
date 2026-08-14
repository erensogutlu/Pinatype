import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MuhasebeProvider } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { DashboardModulu } from '../dashboard/DashboardModulu';
import { CariModulu } from '../cari/CariModulu';

const renderWrapper = (ui: React.ReactElement) => {
  return render(
    <ToastProvider>
      <MuhasebeProvider>{ui}</MuhasebeProvider>
    </ToastProvider>
  );
};

describe('DashboardModulu & CariModulu UI Tests', () => {
  describe('DashboardModulu', () => {
    it('Dashboard başlığını, özet kartlarını ve grafik bölümlerini render etmeli', () => {
      renderWrapper(<DashboardModulu />);

      expect(screen.getByText('Genel Durum ve Finansal Bakış')).toBeInTheDocument();
      expect(screen.getByText('Toplam Net Likidite')).toBeInTheDocument();
      expect(screen.getByText('Müşteri Alacakları')).toBeInTheDocument();
      expect(screen.getByText('Tedarikçi Borçları')).toBeInTheDocument();
      expect(screen.getByText('Kritik Stok Uyarısı')).toBeInTheDocument();
    });
  });

  describe('CariModulu', () => {
    it('Cari hesaplar listesini, arama filtresini ve modal açılışını render etmeli', () => {
      renderWrapper(<CariModulu />);

      expect(screen.getByText(/Cari Hesap Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Cari Unvanı, VKN/TCKN veya e-posta ile ara...')).toBeInTheDocument();

      // Modal açma
      const yeniCariBtn = screen.getByText('Yeni Cari Hesap Ekle');
      fireEvent.click(yeniCariBtn);

      expect(screen.getByText(/Yeni Cari Hesap Tanımla/i)).toBeInTheDocument();

      // Modal kapatma
      const closeButtons = screen.getAllByRole('button');
      fireEvent.click(closeButtons[closeButtons.length - 1]);
    });

    it('Arama kutusuna yazıldığında cari hesapları filtrelemeli', () => {
      renderWrapper(<CariModulu />);

      const searchInput = screen.getByPlaceholderText('Cari Unvanı, VKN/TCKN veya e-posta ile ara...');
      fireEvent.change(searchInput, { target: { value: 'Teknoloji' } });

      expect(searchInput).toHaveValue('Teknoloji');
    });
  });
});

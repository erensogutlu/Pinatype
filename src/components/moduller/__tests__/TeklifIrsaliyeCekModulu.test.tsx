import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MuhasebeProvider } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { TeklifModulu } from '../teklif/TeklifModulu';
import { IrsaliyeModulu } from '../irsaliye/IrsaliyeModulu';
import { CekModulu } from '../cek/CekModulu';

const renderWrapper = (ui: React.ReactElement) => {
  return render(
    <ToastProvider>
      <MuhasebeProvider>{ui}</MuhasebeProvider>
    </ToastProvider>
  );
};

describe('TeklifModulu, IrsaliyeModulu & CekModulu UI Tests', () => {
  describe('TeklifModulu', () => {
    it('Teklifler listesini ve yeni teklif modalını render etmeli', () => {
      renderWrapper(<TeklifModulu />);

      expect(screen.getByText(/Teklif ve Sipariş Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Teklif No veya Cari Unvan ara...')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Yeni Teklif Oluştur'));

      expect(screen.getByText(/Yeni Satış Teklifi \(Proforma Fatura\)/i)).toBeInTheDocument();
    });
  });

  describe('IrsaliyeModulu', () => {
    it('İrsaliyeler listesini ve sevk irsaliyesi oluşturma modalını render etmeli', () => {
      renderWrapper(<IrsaliyeModulu />);

      expect(screen.getByText(/e-İrsaliye Sevkiyat Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('İrsaliye No, cari veya plaka ara...')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Yeni e-İrsaliye Kes'));

      expect(screen.getByText(/Yeni Sevk e-İrsaliyesi Kes/i)).toBeInTheDocument();
    });
  });

  describe('CekModulu', () => {
    it('Çek & senet portföyünü ve yeni çek ekleme modalını render etmeli', () => {
      renderWrapper(<CekModulu />);

      expect(screen.getByText('Çek ve Senet Takip Portföyü')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Çek no, banka veya borçlu ara...')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Yeni Çek / Senet Girişi'));

      expect(screen.getByText(/Yeni Çek \/ Senet Kaydı/i)).toBeInTheDocument();
    });
  });
});

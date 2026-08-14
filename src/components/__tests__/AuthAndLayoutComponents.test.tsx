import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MuhasebeProvider } from '../../context/MuhasebeContext';
import { ToastProvider } from '../../context/ToastContext';
import { GirisSayfasi } from '../auth/GirisSayfasi';
import { Logo } from '../layout/Logo';
import { Navbar } from '../layout/Navbar';
import { Sidebar } from '../layout/Sidebar';
import { KisayollarModal } from '../moduller/ortak/KisayollarModal';

const renderWrapper = (ui: React.ReactElement) => {
  return render(
    <ToastProvider>
      <MuhasebeProvider>{ui}</MuhasebeProvider>
    </ToastProvider>
  );
};

describe('Auth & Layout Components UI Tests', () => {
  describe('Logo Component', () => {
    it('Logo SVG nesnesini render etmeli', () => {
      const { container } = render(<Logo />);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });

  describe('GirisSayfasi Component', () => {
    it('Giriş formunu, başlığı ve demo kullanıcı alanını render etmeli', () => {
      renderWrapper(<GirisSayfasi />);

      expect(screen.getByText(/Bulut Ön Muhasebe Portalı/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('demo@pinatype.com')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    });
  });

  describe('Navbar Component', () => {
    it('Canlı döviz kurlarını ve kullanıcı profil alanını render etmeli', () => {
      renderWrapper(<Navbar setMobilAcik={() => {}} />);

      expect(screen.getByText(/USD/i)).toBeInTheDocument();
      expect(screen.getByText(/EUR/i)).toBeInTheDocument();
    });
  });

  describe('Sidebar Component', () => {
    it('Ana gezinme menülerini (Dashboard, Cari, Stok, Fatura vb.) render etmeli', () => {
      renderWrapper(<Sidebar mobilAcik={false} setMobilAcik={() => {}} />);

      expect(screen.getByText(/Genel Bakış/i)).toBeInTheDocument();
      expect(screen.getByText(/Cari Hesap Yönetimi/i)).toBeInTheDocument();
      expect(screen.getByText(/Kasa & Banka Takibi/i)).toBeInTheDocument();
      expect(screen.getByText(/Satış Faturaları/i)).toBeInTheDocument();
    });
  });

  describe('KisayollarModal Component', () => {
    it('Klavye kısayolları kılavuzunu render etmeli ve kapatılabilmeli', () => {
      let isOpened = true;
      render(
        <KisayollarModal acik={isOpened} onKapat={() => { isOpened = false; }} />
      );

      expect(screen.getByText(/Klavye Kısayolları Haritası/i)).toBeInTheDocument();
      expect(screen.getByText(/Cari Hesaplar Sayfasına Git/i)).toBeInTheDocument();

      const closeBtn = screen.getByText(/Anladım, Kapat/i);
      fireEvent.click(closeBtn);

      expect(isOpened).toBe(false);
    });
  });
});

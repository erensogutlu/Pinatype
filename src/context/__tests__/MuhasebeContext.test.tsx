import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MuhasebeProvider, useMuhasebe } from '../MuhasebeContext';
import { ToastProvider } from '../ToastContext';

const ContextTesterComponent: React.FC = () => {
  const {
    aktifSekme,
    setAktifSekme,
    oturumAcildi,
    oturumAc,
    oturumKapats,
    cariHesaplar,
    cariEkle,
    cariSil,
    stoklar,
    stokEkle,
    kasaBankaHesaplari,
    kasaIslemiEkle,
    dashboardOzet,
    tema,
    temaDegistir
  } = useMuhasebe();

  return (
    <div>
      <span data-testid="aktif-sekme">{aktifSekme}</span>
      <button onClick={() => setAktifSekme('cari')}>Sekme Değiştir</button>

      <span data-testid="oturum-durum">{oturumAcildi ? 'Giriş Yapıldı' : 'Çıkış Yapıldı'}</span>
      <button onClick={() => oturumAc('admin@pinatype.com.tr', '123456')}>Giriş Yap</button>
      <button onClick={oturumKapats}>Çıkış Yap</button>

      <span data-testid="cari-sayisi">{cariHesaplar.length}</span>
      <button
        onClick={() =>
          cariEkle({
            unvan: 'Test Cari Ltd.',
            tip: 'musteri',
            vergiNoTckn: '1234567890',
            telefon: '5551112233',
            eposta: 'test@cari.com',
            alacakBakiye: 1000,
            borcBakiye: 0
          })
        }
      >
        Cari Ekle
      </button>

      {cariHesaplar.length > 0 && (
        <button onClick={() => cariSil(cariHesaplar[0].id)}>İlk Cariyi Sil</button>
      )}

      <span data-testid="stok-sayisi">{stoklar.length}</span>
      <button
        onClick={() =>
          stokEkle({
            ad: 'Yeni Test Ürünü',
            tip: 'urun',
            kategori: 'Yazılım',
            birim: 'Adet',
            alisFiyati: 100,
            satisFiyati: 200,
            kdvOrani: 20,
            miktar: 50,
            kritikStokMiktari: 5
          })
        }
      >
        Stok Ekle
      </button>

      <span data-testid="net-bakiye">{dashboardOzet.netBakiye}</span>
      <span data-testid="tema">{tema}</span>
      <button onClick={temaDegistir}>Tema Değiştir</button>
    </div>
  );
};

describe('MuhasebeContext & MuhasebeProvider', () => {
  it('useMuhasebe Provider dışında çağrıldığında hata fırlatmalı', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ContextTesterComponent />)).toThrow(
      'useMuhasebe hooks, MuhasebeProvider içerisinde kullanılmalıdır.'
    );
    consoleError.mockRestore();
  });

  it('Varsayılan state değerleri doğru yüklenmeli ve sekme değiştirilebilmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ContextTesterComponent />
        </MuhasebeProvider>
      </ToastProvider>
    );

    expect(screen.getByTestId('aktif-sekme')).toHaveTextContent('dashboard');
    fireEvent.click(screen.getByText('Sekme Değiştir'));
    expect(screen.getByTestId('aktif-sekme')).toHaveTextContent('cari');
  });

  it('Oturum açma ve kapatma işlevi düzgün çalışmalı', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ContextTesterComponent />
        </MuhasebeProvider>
      </ToastProvider>
    );

    expect(screen.getByTestId('oturum-durum')).toHaveTextContent('Giriş Yapıldı');
    fireEvent.click(screen.getByText('Çıkış Yap'));
    expect(screen.getByTestId('oturum-durum')).toHaveTextContent('Çıkış Yapıldı');

    fireEvent.click(screen.getByText('Giriş Yap'));
    expect(screen.getByTestId('oturum-durum')).toHaveTextContent('Giriş Yapıldı');
  });

  it('Cari hesabı eklenebilmeli ve silinebilmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ContextTesterComponent />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicSayi = Number(screen.getByTestId('cari-sayisi').textContent);
    fireEvent.click(screen.getByText('Cari Ekle'));
    expect(Number(screen.getByTestId('cari-sayisi').textContent)).toBe(baslangicSayi + 1);

    fireEvent.click(screen.getByText('İlk Cariyi Sil'));
    expect(Number(screen.getByTestId('cari-sayisi').textContent)).toBe(baslangicSayi);
  });

  it('Stok ürünü eklenebilmeli ve stok sayısı artmalı', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ContextTesterComponent />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicSayi = Number(screen.getByTestId('stok-sayisi').textContent);
    fireEvent.click(screen.getByText('Stok Ekle'));
    expect(Number(screen.getByTestId('stok-sayisi').textContent)).toBe(baslangicSayi + 1);
  });

  it('Tema (light/dark) değiştirilebilmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ContextTesterComponent />
        </MuhasebeProvider>
      </ToastProvider>
    );

    expect(screen.getByTestId('tema')).toHaveTextContent('dark');
    fireEvent.click(screen.getByText('Tema Değiştir'));
    expect(screen.getByTestId('tema')).toHaveTextContent('light');
  });
});

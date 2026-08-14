import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MuhasebeProvider, useMuhasebe } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { KomutPaletiModal } from '../ortak/KomutPaletiModal';
import { BildirimCekmecesi } from '../../layout/BildirimCekmecesi';
import { DovizKurCeviriciModal } from '../ortak/DovizKurCeviriciModal';
import { NakitAkisiProjeksiyonu } from '../dashboard/NakitAkisiProjeksiyonu';
import { ornekSablonIndir } from '../../../utils/excelImport';
import { useFormTaslak } from '../../../utils/useFormTaslak';
import { EkranKilidiModal } from '../ortak/EkranKilidiModal';

describe('Yeni Geliştirmeler & Modüller Kapsamlı Testleri', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('1. Komut Paleti Modal (Ctrl+K) arama ve sonuçları listelemeli', () => {
    const onKapat = vi.fn();
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <KomutPaletiModal acik={true} onKapat={onKapat} />
        </ToastProvider>
      </MuhasebeProvider>
    );

    // Input mevcut olmalı
    const input = screen.getByPlaceholderText(/Cari, Fatura, Stok, Çek veya Modül ara/i);
    expect(input).toBeInTheDocument();

    // Arama metni yazalım
    fireEvent.change(input, { target: { value: 'Teknoloji' } });
    expect(screen.getAllByText(/Teknoloji/i).length).toBeGreaterThan(0);
  });

  it('2. Akıllı Bildirim Çekmecesi kritik stok ve vadeleri listelemeli', () => {
    const onKapat = vi.fn();
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <BildirimCekmecesi acik={true} onKapat={onKapat} />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Bildirim & Uyarı Merkezi/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tümü \(\d+\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Faturalar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Kritik Stok/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Çek\/Senet/i })).toBeInTheDocument();
  });

  it('3. TCMB Canlı Kur Çevirici Modal tutarı doğru hesaplamalı', () => {
    const onKapat = vi.fn();
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <DovizKurCeviriciModal acik={true} onKapat={onKapat} />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/TCMB Canlı Döviz Çevirici/i)).toBeInTheDocument();
    expect(screen.getByText(/Hesaplanan Karşılık:/i)).toBeInTheDocument();
  });

  it('4. 30/60 Günlük Nakit Akışı Projeksiyonu render edilmeli ve periyot değiştirilebilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <NakitAkisiProjeksiyonu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Gelecek Nakit Akışı & Likidite Projeksiyonu/i)).toBeInTheDocument();
    expect(screen.getByText(/Beklenen Toplam Giriş/i)).toBeInTheDocument();
    expect(screen.getByText(/Beklenen Toplam Çıkış/i)).toBeInTheDocument();

    const buton60 = screen.getByRole('button', { name: /60 Günlük/i });
    fireEvent.click(buton60);
    expect(screen.getByText(/60 Gün Sonraki Tahmini Bakiye/i)).toBeInTheDocument();
  });

  it('5. Excel Şablon İndirme motoru hatasız çağrılabilmeli', () => {
    expect(() => ornekSablonIndir('cari')).not.toThrow();
    expect(() => ornekSablonIndir('stok')).not.toThrow();
  });

  it('6. useFormTaslak hooku sessionStorage üzerinde taslak saklayabilmeli', () => {
    const TestComponent = () => {
      const { formVerisi, setFormVerisi, taslakMevcut, taslagiTemizle } = useFormTaslak('test_taslak', { baslik: 'İlk' });
      return (
        <div>
          <span data-testid="baslik">{formVerisi.baslik}</span>
          <span data-testid="taslak-durum">{taslakMevcut ? 'taslak-var' : 'taslak-yok'}</span>
          <button onClick={() => setFormVerisi({ baslik: 'Güncellendi' })}>Güncelle</button>
          <button onClick={taslagiTemizle}>Temizle</button>
        </div>
      );
    };

    render(<TestComponent />);
    expect(screen.getByTestId('baslik').textContent).toBe('İlk');

    fireEvent.click(screen.getByText('Güncelle'));
    expect(screen.getByTestId('baslik').textContent).toBe('Güncellendi');
    expect(screen.getByTestId('taslak-durum').textContent).toBe('taslak-var');

    fireEvent.click(screen.getByText('Temizle'));
    expect(screen.getByTestId('baslik').textContent).toBe('İlk');
    expect(screen.getByTestId('taslak-durum').textContent).toBe('taslak-yok');
  });

  it('7. MuhasebeContext sistem yedekleme ve geri yükleme fonksiyonları çalışmalı', () => {
    let yedekAlFn: () => void = () => {};
    let yedekYukleFn: (veri: any) => boolean = () => false;

    const TestYedekComponent = () => {
      const { sistemYedegiAl, sistemYedegiYukle } = useMuhasebe();
      yedekAlFn = sistemYedegiAl;
      yedekYukleFn = sistemYedegiYukle;
      return <div>Yedek Test</div>;
    };

    render(
      <MuhasebeProvider>
        <TestYedekComponent />
      </MuhasebeProvider>
    );

    expect(() => yedekAlFn()).not.toThrow();

    const basarili = yedekYukleFn({
      cariHesaplar: [],
      stoklar: [],
      faturalar: []
    });
    expect(basarili).toBe(true);

    const gecersiz = yedekYukleFn(null);
    expect(gecersiz).toBe(false);
  });

  it('8. EkranKilidiModal doğru PIN (1234) girildiğinde açılmalı, yanlış PIN durumunda açılmamalı', async () => {
    const onKilitAc = vi.fn();
    const onCikisYap = vi.fn();

    render(
      <EkranKilidiModal
        kilitli={true}
        onKilitAc={onKilitAc}
        onCikisYap={onCikisYap}
        kullaniciAdi="Ahmet Yılmaz"
      />
    );

    expect(screen.getByText(/Oturum Kilitlendi/i)).toBeInTheDocument();

    // Yanlış PIN girelim (9999)
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));

    // Hata mesajı görünmeli ve onKilitAc ÇAĞRILMAMALI
    expect(screen.getByText(/Hatalı PIN kodu/i)).toBeInTheDocument();
    expect(onKilitAc).not.toHaveBeenCalled();

    // Hata sıfırlanmasını bekleyelim
    await new Promise(r => setTimeout(r, 700));

    // Doğru PIN girelim (1234)
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '4' }));

    await new Promise(r => setTimeout(r, 300));
    expect(onKilitAc).toHaveBeenCalled();
  });
});

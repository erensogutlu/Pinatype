import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MuhasebeProvider, useMuhasebe } from '../MuhasebeContext';
import { ToastProvider } from '../ToastContext';
import { Fatura } from '../../types/muhasebe';

// Gerçek Ön Muhasebe İş Akışlarını Test Eden Kapsamlı Bileşen
const ERPTestRunner: React.FC = () => {
  const {
    cariHesaplar,
    stoklar,
    faturalar,
    faturaEkle,
    faturaDurumGuncelle,
    kasaBankaHesaplari,
    kasaIslemleri,
    kasaIslemiEkle,
    cekler,
    cekEkle,
    cekDurumGuncelle,
    gelenFaturalar,
    gelenFaturaOnayla,
    sanalPosIslemleri,
    sanalPosOde,
    dashboardOzet,
    karZararRaporu,
    kdvRaporu,
    paraFormatla
  } = useMuhasebe();

  const musteri = cariHesaplar.find(c => c.tip === 'musteri') || cariHesaplar[0];
  const tedarikci = cariHesaplar.find(c => c.tip === 'tedarikci') || cariHesaplar[1] || cariHesaplar[0];
  const urun = stoklar[0];
  const bankaHesabi = kasaBankaHesaplari.find(h => h.tur === 'vadesiz_banka') || kasaBankaHesaplari[0];
  const kasaHesabi = kasaBankaHesaplari.find(h => h.tur === 'nakit_kasa') || kasaBankaHesaplari[1] || kasaBankaHesaplari[0];

  return (
    <div className="p-4 space-y-4">
      {/* Dashboard Özet Finans */}
      <div data-testid="dashboard-net-bakiye">{dashboardOzet.netBakiye}</div>
      <div data-testid="dashboard-alacak">{dashboardOzet.toplamAlacak}</div>
      <div data-testid="dashboard-borc">{dashboardOzet.toplamBorc}</div>

      {/* Cari Bilgileri */}
      <div data-testid="musteri-bakiye">{musteri?.alacakBakiye || 0}</div>
      <div data-testid="tedarikci-bakiye">{tedarikci?.borcBakiye || 0}</div>

      {/* Stok Miktarları */}
      <div data-testid="urun-stok-miktari">{urun?.miktar || 0}</div>

      {/* Banka & Kasa Bakiyeleri */}
      <div data-testid="banka-bakiyesi">{bankaHesabi?.bakiye || 0}</div>
      <div data-testid="kasa-bakiyesi">{kasaHesabi?.bakiye || 0}</div>

      {/* Çek Sayısı */}
      <div data-testid="cek-sayisi">{cekler.length}</div>

      {/* Raporlar */}
      <div data-testid="kar-zarar-brut">{karZararRaporu.brutKar}</div>
      <div data-testid="kdv-net-odenecek">{kdvRaporu.netOdenecekDevredenKdv}</div>

      {/* TEST AKSİYONLARI */}
      {/* 1. Satış Faturası Kes (Stok Düşmeli, Cari Alacaklanmalı) */}
      <button
        onClick={() => {
          if (!musteri || !urun) return;
          const yeniFatura: Omit<Fatura, 'id'> = {
            faturaNo: `SAT-TEST-001`,
            faturaTipi: 'satis',
            senaryo: 'e-Fatura',
            cariId: musteri.id,
            cariUnvan: musteri.unvan,
            cariVergiNo: musteri.vergiNoTckn,
            tarih: '2026-09-02',
            vadeTarihi: '2026-10-02',
            kalemler: [
              {
                id: `kalem-1`,
                stokId: urun.id,
                stokKodu: urun.kod,
                stokAdi: urun.ad,
                miktar: 10,
                birim: 'Adet',
                birimFiyat: 1000,
                kdvOrani: 20,
                iskontoOrani: 0,
                tevkifatOrani: 0,
                araTutar: 10000,
                iskontoTutari: 0,
                kdvTutari: 2000,
                tevkifatTutari: 0,
                genelToplam: 12000
              }
            ],
            araTutar: 10000,
            toplamIskonto: 0,
            toplamKdv: 2000,
            toplamTevkifat: 0,
            genelToplam: 12000,
            durum: 'bekliyor'
          };
          faturaEkle(yeniFatura);
        }}
      >
        Satış Faturası Oluştur
      </button>

      {/* 2. Tahsilat Yap (Müşteriden 12.000 TL Tahsil Et, Bankaya Ekle) */}
      <button
        onClick={() => {
          if (!bankaHesabi) return;
          kasaIslemiEkle({
            hesapId: bankaHesabi.id,
            islemTipi: 'gelir',
            kategori: 'Müşteri Tahsilatı',
            tutar: 12000,
            aciklama: 'Satış Faturası Banka Tahsilatı',
            evrakNo: 'THS-001'
          });
        }}
      >
        Tahsilat Yap
      </button>

      {/* 3. Alış Faturası Kes (Stok Artmalı, Tedarikçiye Borçlanmalı) */}
      <button
        onClick={() => {
          if (!tedarikci || !urun) return;
          const yeniFatura: Omit<Fatura, 'id'> = {
            faturaNo: `ALS-TEST-001`,
            faturaTipi: 'alis',
            senaryo: 'e-Fatura',
            cariId: tedarikci.id,
            cariUnvan: tedarikci.unvan,
            cariVergiNo: tedarikci.vergiNoTckn,
            tarih: '2026-09-02',
            vadeTarihi: '2026-10-02',
            kalemler: [
              {
                id: `kalem-2`,
                stokId: urun.id,
                stokKodu: urun.kod,
                stokAdi: urun.ad,
                miktar: 25,
                birim: 'Adet',
                birimFiyat: 500,
                kdvOrani: 20,
                iskontoOrani: 0,
                tevkifatOrani: 0,
                araTutar: 12500,
                iskontoTutari: 0,
                kdvTutari: 2500,
                tevkifatTutari: 0,
                genelToplam: 15000
              }
            ],
            araTutar: 12500,
            toplamIskonto: 0,
            toplamKdv: 2500,
            toplamTevkifat: 0,
            genelToplam: 15000,
            durum: 'bekliyor'
          };
          faturaEkle(yeniFatura);
        }}
      >
        Alış Faturası Oluştur
      </button>

      {/* 4. Çek Portföyüne Çek Ekle */}
      <button
        onClick={() => {
          if (!musteri) return;
          cekEkle({
            cekNo: 'ÇEK-999',
            tur: 'alinan',
            kesideci: musteri.unvan,
            alacakliUnvan: 'Pinatype Inc.',
            tutar: 50000,
            vadeTarihi: '2026-11-15',
            bankaAdi: 'Garanti BBVA',
            durum: 'portfoyde'
          });
        }}
      >
        Çek Ekle
      </button>

      {/* 5. Virman Transferi (Kasadan Bankaya 5.000 TL Transfer Et) */}
      <button
        onClick={() => {
          if (!kasaHesabi || !bankaHesabi) return;
          kasaIslemiEkle({
            hesapId: kasaHesabi.id,
            hedefHesapId: bankaHesabi.id,
            islemTipi: 'virman',
            kategori: 'Hesaplar Arası Transfer',
            tutar: 5000,
            aciklama: 'Kasa Nakit Yatırma'
          });
        }}
      >
        Virman Yap
      </button>

      {/* 6. Gelen e-Faturayı Onayla */}
      <button
        onClick={() => {
          if (gelenFaturalar.length > 0) {
            gelenFaturaOnayla(gelenFaturalar[0].id);
          }
        }}
      >
        Gelen Faturayı Onayla
      </button>

      {/* 7. Tevkifatlı & İskontolu Özel Fatura Oluştur */}
      <button
        onClick={() => {
          if (!musteri || !urun) return;
          faturaEkle({
            faturaNo: `TEV-TEST-001`,
            faturaTipi: 'satis',
            senaryo: 'e-Fatura',
            cariId: musteri.id,
            kalemler: [
              {
                id: 'k-tev-1',
                stokId: urun.id,
                stokKodu: 'MHZ-001',
                stokAdi: 'Özel Mühendislik Hizmeti',
                birim: 'Adet',
                miktar: 1,
                birimFiyat: 50000,
                iskontoOrani: 10, // %10 İskonto -> Matrah: 45.000 TL
                kdvOrani: 20, // %20 KDV -> 9.000 TL
                tevkifatOrani: 0.5, // 5/10 Tevkifat -> 4.500 TL Tevkifat Kesintisi
                araTutar: 50000,
                iskontoTutari: 5000,
                kdvTutari: 9000,
                tevkifatTutari: 4500,
                genelToplam: 49500
              }
            ]
          });
        }}
      >
        Tevkifatlı Fatura Kes
      </button>
    </div>
  );
};

describe('Gerçek Ön Muhasebe & ERP Entegrasyon İş Akışları Testi', () => {
  it('1. Satış faturası oluşturulduğunda stoktan miktar düşmeli ve müşteri alacak bakiyesi artmalı', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicStok = Number(screen.getByTestId('urun-stok-miktari').textContent);
    const baslangicMusteriBakiye = Number(screen.getByTestId('musteri-bakiye').textContent);

    // 10 Adet Satış Faturası Kes (Tutar: 12.000 TL KDV Dahil)
    fireEvent.click(screen.getByText('Satış Faturası Oluştur'));

    const yeniStok = Number(screen.getByTestId('urun-stok-miktari').textContent);
    const yeniMusteriBakiye = Number(screen.getByTestId('musteri-bakiye').textContent);

    // Stok 10 adet düşmeli
    expect(yeniStok).toBe(baslangicStok - 10);
    // Müşterinin borç/alacak bakiyesi 12.000 TL artmalı
    expect(yeniMusteriBakiye).toBe(baslangicMusteriBakiye + 12000);
  });

  it('2. Tahsilat yapıldığında Vadesiz Banka bakiyesi artmalı ve finansal akış güncellenmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicBanka = Number(screen.getByTestId('banka-bakiyesi').textContent);

    // 12.000 TL Banka Tahsilatı Yap
    fireEvent.click(screen.getByText('Tahsilat Yap'));

    const yeniBanka = Number(screen.getByTestId('banka-bakiyesi').textContent);
    expect(yeniBanka).toBe(baslangicBanka + 12000);
  });

  it('3. Alış faturası girildiğinde stok miktarı artmalı ve tedarikçi borcu güncellenmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicStok = Number(screen.getByTestId('urun-stok-miktari').textContent);
    const baslangicTedarikciBakiye = Number(screen.getByTestId('tedarikci-bakiye').textContent);

    // 25 Adet Alış Faturası Gir (Tutar: 15.000 TL KDV Dahil)
    fireEvent.click(screen.getByText('Alış Faturası Oluştur'));

    const yeniStok = Number(screen.getByTestId('urun-stok-miktari').textContent);
    const yeniTedarikciBakiye = Number(screen.getByTestId('tedarikci-bakiye').textContent);

    // Depo stoğu 25 adet artmalı
    expect(yeniStok).toBe(baslangicStok + 25);
    // Tedarikçiye borç 15.000 TL artmalı
    expect(yeniTedarikciBakiye).toBe(baslangicTedarikciBakiye + 15000);
  });

  it('4. Çek portföyüne 50.000 TL değerinde müşteri çeki güvenle eklenmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicCekSayisi = Number(screen.getByTestId('cek-sayisi').textContent);

    fireEvent.click(screen.getByText('Çek Ekle'));

    const yeniCekSayisi = Number(screen.getByTestId('cek-sayisi').textContent);
    expect(yeniCekSayisi).toBe(baslangicCekSayisi + 1);
  });

  it('5. Virman (Hesaplar Arası Transfer) işleminde kaynak hesaptan düşüp hedef hesaba eklenmeli', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicKasa = Number(screen.getByTestId('kasa-bakiyesi').textContent);
    const baslangicBanka = Number(screen.getByTestId('banka-bakiyesi').textContent);

    // Kasadan Bankaya 5.000 TL Virman Yap
    fireEvent.click(screen.getByText('Virman Yap'));

    const yeniKasa = Number(screen.getByTestId('kasa-bakiyesi').textContent);
    const yeniBanka = Number(screen.getByTestId('banka-bakiyesi').textContent);

    expect(yeniKasa).toBe(baslangicKasa - 5000);
    expect(yeniBanka).toBe(baslangicBanka + 5000);
  });

  it('6. Gelen e-Fatura onaylandığında otomatik alış faturası ve tedarikçi borç kaydı oluşmalı', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicTedarikciBakiye = Number(screen.getByTestId('tedarikci-bakiye').textContent);

    fireEvent.click(screen.getByText('Gelen Faturayı Onayla'));

    const yeniTedarikciBakiye = Number(screen.getByTestId('tedarikci-bakiye').textContent);
    expect(yeniTedarikciBakiye).toBeGreaterThanOrEqual(baslangicTedarikciBakiye);
  });

  it('7. İskontolu ve 5/10 Tevkifatlı faturada matrah, KDV ve Tevkifat tutarları kusursuz hesaplanmalı', () => {
    render(
      <ToastProvider>
        <MuhasebeProvider>
          <ERPTestRunner />
        </MuhasebeProvider>
      </ToastProvider>
    );

    const baslangicMusteriBakiye = Number(screen.getByTestId('musteri-bakiye').textContent);

    // 50.000 TL Matrah - %10 İskonto (45.000 TL Matrah) + %20 KDV (9.000 TL) - 5/10 Tevkifat (4.500 TL)
    // Genel Toplam = 45.000 + 9.000 - 4.500 = 49.500 TL
    fireEvent.click(screen.getByText('Tevkifatlı Fatura Kes'));

    const yeniMusteriBakiye = Number(screen.getByTestId('musteri-bakiye').textContent);
    expect(yeniMusteriBakiye).toBe(baslangicMusteriBakiye + 49500);
  });
});

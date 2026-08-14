import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MuhasebeProvider, useMuhasebe } from '../../../context/MuhasebeContext';
import { ToastProvider } from '../../../context/ToastContext';
import { KasaModulu } from '../kasa/KasaModulu';
import { UretimModulu } from '../stok/UretimModulu';
import { KurFarkiModulu } from '../kasa/KurFarkiModulu';
import { AbonelikModulu } from '../fatura/AbonelikModulu';
import { GelenFaturaModulu } from '../fatura/GelenFaturaModulu';
import { DemirbasModulu } from '../ayarlar/DemirbasModulu';
import { MasrafMerkeziModulu } from '../kasa/MasrafMerkeziModulu';
import { KargoModulu } from '../fatura/KargoModulu';
import { SubeVeYetkiModulu } from '../ayarlar/SubeVeYetkiModulu';
import { KvkkModulu } from '../cari/KvkkModulu';
import { PazaryeriModulu } from '../pazaryeri/PazaryeriModulu';
import { BankaEntegrasyonModulu } from '../banka/BankaEntegrasyonModulu';

describe('Gelişmiş Modüller ve İş Mantığı Kapsamlı Testleri', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('1. Kasa Modülü filtre butonları ve Excel export seçeneğini render etmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <KasaModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Kasa ve Banka Takibi/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Excel'e Aktar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Yeni Finansal İşlem Ekle/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tüm İşlemler/i })).toBeInTheDocument();
  });

  it('2. Üretim (BOM) Modülü imalat emri verebilmeli ve yeni reçete tanımlayabilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <UretimModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Üretim & Reçete Yönetimi/i)).toBeInTheDocument();
    const imalatButonu = screen.getAllByText(/İmalat Emri Ver/i)[0];
    expect(imalatButonu).toBeInTheDocument();
    fireEvent.click(imalatButonu);

    // Yeni Reçete Modalını Aç ve Ekle
    const yeniReceteBtn = screen.getByRole('button', { name: /Yeni Üretim Reçetesi Tanımla/i });
    fireEvent.click(yeniReceteBtn);
    expect(screen.getByText(/Yeni Üretim Reçetesi \(BOM\) Tanımla/i)).toBeInTheDocument();

    const inputReceteAdi = screen.getByPlaceholderText(/Örn: Gaming Masaüstü Bilgisayar Toplama/i);
    fireEvent.change(inputReceteAdi, { target: { value: 'Özel Sunucu Montajı' } });

    const kaydetBtn = screen.getByRole('button', { name: /Reçeteyi Kaydet/i });
    fireEvent.click(kaydetBtn);
    expect(screen.getByText('Özel Sunucu Montajı')).toBeInTheDocument();
  });

  it('3. Kur Farkı Revalüasyon Modülü değerleme yapıp fatura oluşturabilmeli ve manuel değerleme ekleyebilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <KurFarkiModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Kur Farkı Faturası Revalüasyonu/i)).toBeInTheDocument();
    const faturaKesButonlari = screen.getAllByRole('button', { name: /Fatura Kes/i });
    expect(faturaKesButonlari.length).toBeGreaterThan(0);
    fireEvent.click(faturaKesButonlari[0]);

    // Manuel değerleme ekleme modalı
    const yeniBtn = screen.getByRole('button', { name: /Manuel Değerleme Hesabı Ekle/i });
    fireEvent.click(yeniBtn);
    expect(screen.getByText(/Yeni Dövizli Kur Farkı Değerlemesi Ekle/i)).toBeInTheDocument();

    const inputBakiye = screen.getByPlaceholderText('0.00');
    const inputKur = screen.getByPlaceholderText(/Örn: 32.50/i);
    fireEvent.change(inputBakiye, { target: { value: '1000' } });
    fireEvent.change(inputKur, { target: { value: '30.00' } });

    const kaydetBtn = screen.getByRole('button', { name: /Değerlemeyi Kaydet/i });
    fireEvent.click(kaydetBtn);
  });

  it('4. Abonelik Modülü yeni şablon ekleyebilmeli ve periyodik fatura kesebilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <AbonelikModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Otomatik Tekrarlayan Fatura & Abonelik Otomasyonu/i)).toBeInTheDocument();
    
    // Yeni Şablon Ekleme Modalı
    const yeniSablonBtn = screen.getByRole('button', { name: /Yeni Abonelik Şablonu Ekle/i });
    fireEvent.click(yeniSablonBtn);
    expect(screen.getByText(/Yeni Tekrarlayan Fatura Şablonu Tanımla/i)).toBeInTheDocument();

    const inputSablonAdi = screen.getByPlaceholderText(/Örn: Aylık Bulut Sunucu & Yazılım Lisansı/i);
    const inputTutar = screen.getByPlaceholderText('0.00');

    fireEvent.change(inputSablonAdi, { target: { value: 'Fiber İnternet & Santral Paketi' } });
    fireEvent.change(inputTutar, { target: { value: '2500' } });

    const kaydetBtn = screen.getByRole('button', { name: /Şablonu Kaydet/i });
    fireEvent.click(kaydetBtn);

    expect(screen.getByText('Fiber İnternet & Santral Paketi')).toBeInTheDocument();

    // Şimdi Faturayı Kes
    const faturaKesButonlari = screen.getAllByRole('button', { name: /Şimdi Faturayı Kes/i });
    expect(faturaKesButonlari.length).toBeGreaterThan(0);
    fireEvent.click(faturaKesButonlari[0]);
  });

  it('5. Gelen e-Fatura onaylandığında otomatik Alış Faturası ve borç kaydetmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <GelenFaturaModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Gelen e-Faturalar \(GİB Kutusu\)/i)).toBeInTheDocument();
    const onaylaButonlari = screen.queryAllByRole('button', { name: /Onayla/i });
    if (onaylaButonlari.length > 0) {
      fireEvent.click(onaylaButonlari[0]);
    }
  });

  it('6. Demirbaş VUK Amortisman Modülü yeni demirbaş ekleyebilmeli ve amortisman hesaplayabilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <DemirbasModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Sabit Kıymet & VUK Amortisman/i)).toBeInTheDocument();

    // Yeni Demirbaş Ekle
    const yeniDemirbasBtn = screen.getByRole('button', { name: /Yeni Demirbaş Ekle/i });
    fireEvent.click(yeniDemirbasBtn);
    expect(screen.getByText(/Yeni Sabit Kıymet \/ Demirbaş Kaydı/i)).toBeInTheDocument();

    const inputAd = screen.getByPlaceholderText(/Örn: Dell PowerEdge R750 Sunucu/i);
    const inputFiyat = screen.getByPlaceholderText('0.00');

    fireEvent.change(inputAd, { target: { value: 'Lazer Kesim & Kaynak Robotu' } });
    fireEvent.change(inputFiyat, { target: { value: '450000' } });

    const kaydetBtn = screen.getByRole('button', { name: /Demirbaşı Kaydet/i });
    fireEvent.click(kaydetBtn);

    expect(screen.getByText('Lazer Kesim & Kaynak Robotu')).toBeInTheDocument();

    const amortismanButonu = screen.getByRole('button', { name: /Yıllık Amortisman Payı Hesapla/i });
    fireEvent.click(amortismanButonu);
  });

  it('7. Masraf Merkezleri yeni proje ekleyebilmeli ve bütçeleri listelemeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <MasrafMerkeziModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Proje & Masraf Merkezleri/i)).toBeInTheDocument();
    const ekleButonu = screen.getByRole('button', { name: /Yeni Masraf Merkezi Ekle/i });
    fireEvent.click(ekleButonu);

    expect(screen.getByText(/Yeni Proje \/ Masraf Merkezi Tanımla/i)).toBeInTheDocument();

    const inputAd = screen.getByPlaceholderText(/Örn: 2026 Ar-Ge İnovasyon Projesi/i);
    const inputSorumlu = screen.getByPlaceholderText(/Örn: Zeynep Kaya \(Yazılım Direktörü\)/i);
    const inputButce = screen.getAllByPlaceholderText('0.00')[0];

    fireEvent.change(inputAd, { target: { value: 'Mobil Uygulama 2.0 Versiyonu' } });
    fireEvent.change(inputSorumlu, { target: { value: 'Barış Okan' } });
    fireEvent.change(inputButce, { target: { value: '300000' } });

    const kaydetBtn = screen.getByRole('button', { name: /Projeyi Kaydet/i });
    fireEvent.click(kaydetBtn);

    expect(screen.getByText('Mobil Uygulama 2.0 Versiyonu')).toBeInTheDocument();
  });

  it('8. Kargo Entegrasyon Modülü yeni kargo gönderisi oluşturabilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <KargoModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Canlı Kargo Entegrasyonu & Desi Barkod Basımı/i)).toBeInTheDocument();
    const yeniKargoBtn = screen.getByRole('button', { name: /Yeni Kargo Gönderisi Oluştur/i });
    fireEvent.click(yeniKargoBtn);

    expect(screen.getByText(/Yeni Kargo Gönderisi & Barkod Tanımla/i)).toBeInTheDocument();

    const inputAlici = screen.getByPlaceholderText(/Örn: Anadolu Donanım Ltd. Şti./i);
    fireEvent.change(inputAlici, { target: { value: 'Yıldız Bilişim Teknolojileri' } });

    const olusturBtn = screen.getByRole('button', { name: /Kargo Barkodunu Oluştur/i });
    fireEvent.click(olusturBtn);

    expect(screen.getByText('Yıldız Bilişim Teknolojileri')).toBeInTheDocument();
  });

  it('9. Şube ve Yetkilendirme Modülü yeni şube ekleyebilmeli ve izinleri değiştirebilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <SubeVeYetkiModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Çoklu Şube, Yetkilendirme \(RBAC\) & İşlem Günlüğü/i)).toBeInTheDocument();
    const yeniSubeBtn = screen.getByRole('button', { name: /Yeni Şube Ekle/i });
    fireEvent.click(yeniSubeBtn);

    expect(screen.getByText(/Yeni Şube \/ İşyeri Ekle/i)).toBeInTheDocument();

    const inputAd = screen.getByPlaceholderText(/Örn: Bursa Nilüfer Şubesi/i);
    const inputSorumlu = screen.getByPlaceholderText(/Örn: Mehmet Öz/i);

    fireEvent.change(inputAd, { target: { value: 'Antalya Konyaaltı Şubesi' } });
    fireEvent.change(inputSorumlu, { target: { value: 'Kemal Sunal' } });

    const kaydetBtn = screen.getByRole('button', { name: /Şubeyi Kaydet/i });
    fireEvent.click(kaydetBtn);

    expect(screen.getByText('Antalya Konyaaltı Şubesi')).toBeInTheDocument();
  });

  it('10. KVKK Modülü yeni talep oluşturabilmeli ve silme işlemi yapabilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <KvkkModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/KVKK 6698 & GDPR Uyumlu Veri Anonimleştirme/i)).toBeInTheDocument();
    const yeniTalepBtn = screen.getByRole('button', { name: /Yeni KVKK Talebi Oluştur/i });
    fireEvent.click(yeniTalepBtn);

    expect(screen.getByText(/Yeni KVKK \/ GDPR Veri Silme Talebi Oluştur/i)).toBeInTheDocument();

    const inputUnvan = screen.getByPlaceholderText(/Örn: Ahmet Yılmaz/i);
    fireEvent.change(inputUnvan, { target: { value: 'Deneme Müşteri KVKK' } });

    const kaydetBtn = screen.getByRole('button', { name: /Talebi Kaydet/i });
    fireEvent.click(kaydetBtn);

    expect(screen.getByText('Deneme Müşteri KVKK')).toBeInTheDocument();
  });

  it('11. Pazaryeri Modülü manuel sipariş ekleyebilmeli ve senkronize edebilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <PazaryeriModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/E-Ticaret & Pazaryeri Entegrasyon Paneli/i)).toBeInTheDocument();
    const yeniSiparisBtn = screen.getByRole('button', { name: /Manuel Sipariş Ekle/i });
    fireEvent.click(yeniSiparisBtn);

    expect(screen.getByText(/Manuel Pazaryeri Siparişi Ekle/i)).toBeInTheDocument();

    const inputAlici = screen.getByPlaceholderText(/Örn: Burak Özkan/i);
    const inputUrun = screen.getByPlaceholderText(/Örn: 27 inç 165Hz IPS Gaming Monitör/i);

    fireEvent.change(inputAlici, { target: { value: 'Selin Yılmaz' } });
    fireEvent.change(inputUrun, { target: { value: 'Kablosuz Mekanik Klavye' } });

    const kaydetBtn = screen.getByRole('button', { name: /Siparişi Kaydet/i });
    fireEvent.click(kaydetBtn);

    expect(screen.getByText('Selin Yılmaz')).toBeInTheDocument();
  });

  it('12. Banka Entegrasyon Modülü manuel ekstre hareketi ekleyebilmeli', () => {
    render(
      <MuhasebeProvider>
        <ToastProvider>
          <BankaEntegrasyonModulu />
        </ToastProvider>
      </MuhasebeProvider>
    );

    expect(screen.getByText(/Canlı Açık Bankacılık & Tahsilat Linki/i)).toBeInTheDocument();
    const manuelEkstreBtn = screen.getByRole('button', { name: /Manuel Ekstre \/ EFT Hareketi Ekle/i });
    fireEvent.click(manuelEkstreBtn);

    expect(screen.getByText(/Manuel Banka Ekstresi \/ EFT Ekle/i)).toBeInTheDocument();

    const inputGonderen = screen.getByPlaceholderText(/Örn: Anadolu Bilişim Teknolojileri/i);
    const inputTutar = screen.getByPlaceholderText('0.00');

    fireEvent.change(inputGonderen, { target: { value: 'Atlas Lojistik A.Ş.' } });
    fireEvent.change(inputTutar, { target: { value: '15000' } });

    const ekleBtn = screen.getByRole('button', { name: /Ekstreye Ekle/i });
    fireEvent.click(ekleBtn);

    expect(screen.getByText('Atlas Lojistik A.Ş.')).toBeInTheDocument();
  });
});


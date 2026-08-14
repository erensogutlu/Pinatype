import React, { useState, useEffect } from 'react';
import { MuhasebeProvider, useMuhasebe } from './context/MuhasebeContext';
import { ToastProvider } from './context/ToastContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { GirisSayfasi } from './components/auth/GirisSayfasi';
import { DashboardModulu } from './components/moduller/dashboard/DashboardModulu';
import { CariModulu } from './components/moduller/cari/CariModulu';
import { KasaModulu } from './components/moduller/kasa/KasaModulu';
import { FaturaModulu } from './components/moduller/fatura/FaturaModulu';
import { TeklifModulu } from './components/moduller/teklif/TeklifModulu';
import { IrsaliyeModulu } from './components/moduller/irsaliye/IrsaliyeModulu';
import { CekModulu } from './components/moduller/cek/CekModulu';
import { StokModulu } from './components/moduller/stok/StokModulu';
import { RaporlarModulu } from './components/moduller/raporlar/RaporlarModulu';
import { AyarlarModulu } from './components/moduller/ayarlar/AyarlarModulu';
import { KisayollarModal } from './components/moduller/ortak/KisayollarModal';
import { KomutPaletiModal } from './components/moduller/ortak/KomutPaletiModal';
import { BildirimCekmecesi } from './components/layout/BildirimCekmecesi';
import { DovizKurCeviriciModal } from './components/moduller/ortak/DovizKurCeviriciModal';
import { EkranKilidiModal } from './components/moduller/ortak/EkranKilidiModal';
import { GelenFaturaModulu } from './components/moduller/fatura/GelenFaturaModulu';
import { EFaturaEntegratorModulu } from './components/moduller/fatura/EFaturaEntegratorModulu';
import { BankaPosModulu } from './components/moduller/banka/BankaPosModulu';
import { BankaEntegrasyonModulu } from './components/moduller/banka/BankaEntegrasyonModulu';
import { PazaryeriModulu } from './components/moduller/pazaryeri/PazaryeriModulu';
import { DepoModulu } from './components/moduller/depo/DepoModulu';
import { PersonelModulu } from './components/moduller/personel/PersonelModulu';
import { MutabakatModulu } from './components/moduller/mutabakat/MutabakatModulu';
import { MaliMusavirModulu } from './components/moduller/raporlar/MaliMusavirModulu';
import { SubeVeYetkiModulu } from './components/moduller/ayarlar/SubeVeYetkiModulu';
import { BarkodPosModulu } from './components/moduller/stok/BarkodPosModulu';
import { KurFarkiModulu } from './components/moduller/kasa/KurFarkiModulu';
import { UretimModulu } from './components/moduller/stok/UretimModulu';
import { DemirbasModulu } from './components/moduller/ayarlar/DemirbasModulu';
import { MasrafMerkeziModulu } from './components/moduller/kasa/MasrafMerkeziModulu';
import { KargoModulu } from './components/moduller/fatura/KargoModulu';
import { AbonelikModulu } from './components/moduller/fatura/AbonelikModulu';
import { KvkkModulu } from './components/moduller/cari/KvkkModulu';

const AnaUygulamaIcerik: React.FC = () => {
  const { aktifSekme, setAktifSekme, oturumAcildi, faturalar, stoklar, cekler, aktifKullanici, oturumKapats } = useMuhasebe();
  const [mobilAcik, setMobilAcik] = useState(false);
  const [kisayolModalAcik, setKisayolModalAcik] = useState(false);
  const [komutPaletiAcik, setKomutPaletiAcik] = useState(false);
  const [bildirimCekmecesiAcik, setBildirimCekmecesiAcik] = useState(false);
  const [dovizModalAcik, setDovizModalAcik] = useState(false);
  const [ekranKilitli, setEkranKilitli] = useState<boolean>(() => {
    return localStorage.getItem('pinatype_ekran_kilitli') === 'true';
  });

  const handleEkranKilitle = () => {
    localStorage.setItem('pinatype_ekran_kilitli', 'true');
    setEkranKilitli(true);
  };

  const handleEkranKilitAc = () => {
    localStorage.removeItem('pinatype_ekran_kilitli');
    setEkranKilitli(false);
  };

  // Dinamik Uyarı Sayısı Hesaplama
  const kritikBildirimSayisi = React.useMemo(() => {
    const bekleyenFat = faturalar.filter(f => f.durum === 'bekliyor' || f.durum === 'gecikmede').length;
    const kritikStk = stoklar.filter(s => s.tip === 'urun' && s.miktar <= s.kritikStokMiktari).length;
    const bekleyenCek = cekler.filter(c => c.durum === 'portfoyde').length;
    return bekleyenFat + kritikStk + bekleyenCek;
  }, [faturalar, stoklar, cekler]);

  // Global Klavye Kısayolları (Keyboard Shortcuts Listener)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+L ile Ekranı Kilitle
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        handleEkranKilitle();
        return;
      }

      // Ctrl+K veya Cmd+K ile Komut Paleti aç
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setKomutPaletiAcik(prev => !prev);
        return;
      }

      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        if (e.key === 'Escape') {
          target.blur();
          setKisayolModalAcik(false);
          setKomutPaletiAcik(false);
          setBildirimCekmecesiAcik(false);
          setDovizModalAcik(false);
        }
        return;
      }

      if (e.altKey || e.ctrlKey || e.metaKey) return;

      if (e.key === '?' || e.key === 'F1') {
        e.preventDefault();
        setKisayolModalAcik(prev => !prev);
      } else if (e.key === 'Escape') {
        setKisayolModalAcik(false);
        setKomutPaletiAcik(false);
        setBildirimCekmecesiAcik(false);
        setDovizModalAcik(false);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setAktifSekme('fatura');
      } else if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setAktifSekme('dashboard');
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setAktifSekme('cari');
      } else if (e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAktifSekme('kasa');
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        setAktifSekme('stok');
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        setAktifSekme('raporlar');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setAktifSekme]);

  if (!oturumAcildi) {
    return <GirisSayfasi />;
  }

  const modulGetir = () => {
    switch (aktifSekme) {
      case 'dashboard':
        return <DashboardModulu />;
      case 'cari':
        return <CariModulu />;
      case 'kasa':
        return <KasaModulu />;
      case 'fatura':
        return <FaturaModulu />;
      case 'gib-entegrator':
        return <EFaturaEntegratorModulu />;
      case 'gelen-faturalar':
        return <GelenFaturaModulu />;
      case 'banka-pos':
        return <BankaEntegrasyonModulu />;
      case 'pazaryeri':
        return <PazaryeriModulu />;
      case 'kargo':
        return <KargoModulu />;
      case 'abonelik':
        return <AbonelikModulu />;
      case 'teklif':
        return <TeklifModulu />;
      case 'irsaliye':
        return <IrsaliyeModulu />;
      case 'cek':
        return <CekModulu />;
      case 'stok':
        return <StokModulu />;
      case 'uretim':
        return <UretimModulu />;
      case 'barkod-pos':
        return <BarkodPosModulu />;
      case 'depo':
        return <DepoModulu />;
      case 'personel':
        return <PersonelModulu />;
      case 'mutabakat':
        return <MutabakatModulu />;
      case 'mali-musavir':
        return <MaliMusavirModulu />;
      case 'kur-farki':
        return <KurFarkiModulu />;
      case 'masraf-merkezi':
        return <MasrafMerkeziModulu />;
      case 'demirbas':
        return <DemirbasModulu />;
      case 'sube-yetki':
        return <SubeVeYetkiModulu />;
      case 'kvkk':
        return <KvkkModulu />;
      case 'raporlar':
        return <RaporlarModulu />;
      case 'ayarlar':
        return <AyarlarModulu />;
      default:
        return <DashboardModulu />;
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-300 flex max-w-full overflow-x-hidden">
      <Sidebar mobilAcik={mobilAcik} setMobilAcik={setMobilAcik} />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 max-w-full overflow-x-hidden">
        <Navbar
          setMobilAcik={setMobilAcik}
          onKisayolAc={() => setKisayolModalAcik(true)}
          onAramaAc={() => setKomutPaletiAcik(true)}
          onBildirimAc={() => setBildirimCekmecesiAcik(true)}
          onDovizAc={() => setDovizModalAcik(true)}
          onKilitAc={handleEkranKilitle}
          bildirimSayisi={kritikBildirimSayisi}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto overflow-x-hidden">
          {modulGetir()}
        </main>
      </div>

      {/* Güvenli Ekran / Oturum Kilidi */}
      <EkranKilidiModal
        kilitli={ekranKilitli}
        onKilitAc={handleEkranKilitAc}
        onCikisYap={() => {
          handleEkranKilitAc();
          oturumKapats();
        }}
        kullaniciAdi={aktifKullanici?.adSoyad}
      />

      {/* Klavye Kısayolları Rehber Modalı */}
      <KisayollarModal acik={kisayolModalAcik} onKapat={() => setKisayolModalAcik(false)} />

      {/* Global Komut Paleti & Hızlı Arama Modalı (Ctrl+K) */}
      <KomutPaletiModal
        acik={komutPaletiAcik}
        onKapat={() => setKomutPaletiAcik(false)}
        onFaturaKesAc={() => setAktifSekme('fatura')}
      />

      {/* Akıllı Bildirim Çekmecesi */}
      <BildirimCekmecesi
        acik={bildirimCekmecesiAcik}
        onKapat={() => setBildirimCekmecesiAcik(false)}
      />

      {/* TCMB Canlı Döviz Çevirici Modalı */}
      <DovizKurCeviriciModal
        acik={dovizModalAcik}
        onKapat={() => setDovizModalAcik(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <MuhasebeProvider>
      <ToastProvider>
        <AnaUygulamaIcerik />
      </ToastProvider>
    </MuhasebeProvider>
  );
}

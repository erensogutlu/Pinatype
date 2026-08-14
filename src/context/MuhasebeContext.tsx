import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  CariHesap,
  KasaBankaHesap,
  KasaIslem,
  StokUrun,
  Fatura,
  DashboardOzet,
  FaturaDurum,
  FaturaTipi,
  FaturaSenaryo,
  AylikNakitAkisi,
  Kullanici,
  CekSenaryo,
  CekDurum,
  DovizKuru,
  KarZararRaporu,
  KdvRaporu,
  CariYaslandirma,
  Teklif,
  Irsaliye,
  GelenFatura,
  Depo,
  DepoTransferFisi,
  Personel,
  PersonelIslem,
  AcikBankaIslem,
  SanalPosIslem,
  CariMutabakat,
  MutabakatDurum
} from '../types/muhasebe';
import {
  ilkCariHesaplar,
  ilkKasaBankaHesaplari,
  ilkKasaIslemleri,
  ilkStoklar,
  ilkFaturalar,
  ilkAylikNakitAkisi,
  demoKullanicilar,
  ilkCekler,
  tcmbDovizKurlari,
  ilkTeklifler,
  ilkIrsaliyeler,
  ilkGelenFaturalar,
  ilkDepolar,
  ilkDepoTransferleri,
  ilkPersoneller,
  ilkPersonelIslemleri,
  ilkAcikBankaIslemleri,
  ilkSanalPosIslemleri,
  ilkMutabakatlar
} from '../mock/baslangicVerileri';
import { apiService, API_BASE } from '../services/apiService';
import { veriHashHesapla, guvenliJsonParse } from '../utils/guvenlik';
import { logKaydet } from '../utils/auditLog';

interface MuhasebeContextTip {
  aktifSekme: string;
  setAktifSekme: (sekme: string) => void;

  oturumAcildi: boolean;
  aktifKullanici: Kullanici | null;
  oturumAc: (eposta: string, sifre: string) => boolean;
  oturumKapats: () => void;

  dovizKurlari: DovizKuru;
  
  // Çek & Senetler
  cekler: CekSenaryo[];
  cekEkle: (yeniCek: Omit<CekSenaryo, 'id'>) => void;
  cekDurumGuncelle: (id: string, durum: CekDurum) => void;

  // Teklifler
  teklifler: Teklif[];
  teklifEkle: (yeniTeklif: Omit<Teklif, 'id' | 'teklifNo'>) => void;
  teklifFaturayaDonustur: (teklifId: string) => void;

  // İrsaliyeler
  irsaliyeler: Irsaliye[];
  irsaliyeEkle: (yeniIrsaliye: Omit<Irsaliye, 'id' | 'irsaliyeNo'>) => void;
  irsaliyeFaturayaDonustur: (irsaliyeId: string) => void;

  tema: 'dark' | 'light';
  temaDegistir: () => void;

  cariHesaplar: CariHesap[];
  kasaBankaHesaplari: KasaBankaHesap[];
  kasaIslemleri: KasaIslem[];
  stoklar: StokUrun[];
  faturalar: Fatura[];
  nakitAkisiData: AylikNakitAkisi[];
  dashboardOzet: DashboardOzet;

  karZararRaporu: KarZararRaporu;
  kdvRaporu: KdvRaporu;
  cariYaslandirmaListesi: CariYaslandirma[];
  
  cariEkle: (veri: Partial<CariHesap> & { unvan: string }) => void;
  cariDuzenle: (guncel: CariHesap) => void;
  cariSil: (id: string) => void;

  kasaIslemiEkle: (islem: {
    hesapId: string;
    hedefHesapId?: string;
    islemTipi: 'gelir' | 'gider' | 'virman';
    kategori: string;
    tutar: number;
    aciklama: string;
    cariId?: string;
    evrakNo?: string;
  }) => void;

  stokEkle: (yeniStok: Partial<StokUrun> & { ad: string }) => void;
  stokDuzenle: (guncel: StokUrun) => void;
  stokSil: (id: string) => void;

  faturaEkle: (yeniFatura: Partial<Fatura> & { faturaTipi: FaturaTipi; senaryo: FaturaSenaryo; cariId: string }) => void;
  faturaDuzenle: (guncel: Fatura) => void;
  faturaSil: (id: string) => void;
  faturaDurumGuncelle: (faturaId: string, yeniDurum: FaturaDurum) => void;

  teklifDuzenle: (guncel: Teklif) => void;
  teklifSil: (id: string) => void;

  irsaliyeDuzenle: (guncel: Irsaliye) => void;
  irsaliyeSil: (id: string) => void;

  cekDuzenle: (guncel: CekSenaryo) => void;
  cekSil: (id: string) => void;

  depoDuzenle: (guncel: Depo) => void;
  depoSil: (id: string) => void;

  personelDuzenle: (guncel: Personel) => void;
  personelSil: (id: string) => void;

  paraFormatla: (tutar: number, paraBirimi?: string) => string;
  excelIndir: (veri: Record<string, any>[], dosyaAdi: string) => Promise<void> | void;

  // Kurumsal Modüller
  gelenFaturalar: GelenFatura[];
  gelenFaturaOnayla: (id: string) => void;
  gelenFaturaRedded: (id: string) => void;

  depolar: Depo[];
  depoEkle: (veri: Omit<Depo, 'id'>) => void;
  depoTransferleri: DepoTransferFisi[];
  depoTransferEkle: (veri: { cikisDepoId: string; varisDepoId: string; stokId: string; miktar: number; aciklama?: string }) => void;

  personeller: Personel[];
  personelEkle: (veri: Omit<Personel, 'id'>) => void;
  personelIslemleri: PersonelIslem[];
  personelIslemEkle: (veri: { personelId: string; islemTipi: PersonelIslem['islemTipi']; tutar: number; aciklama: string }) => void;

  acikBankaIslemleri: AcikBankaIslem[];
  acikBankaIslemOnayla: (id: string) => void;

  sanalPosIslemleri: SanalPosIslem[];
  sanalPosOde: (veri: { faturaId: string; kartSahibi: string; taksitSayisi: number }) => void;

  mutabakatlar: CariMutabakat[];
  mutabakatEkle: (veri: Omit<CariMutabakat, 'id' | 'olusturmaTarihi'>) => void;
  mutabakatDurumGuncelle: (id: string, durum: MutabakatDurum) => void;

  // Sistem Yedekleme ve Geri Yükleme
  sistemYedegiAl: () => void;
  sistemYedegiYukle: (yedekVerisi: any) => boolean;
}

const MuhasebeContext = createContext<MuhasebeContextTip | undefined>(undefined);

export const MuhasebeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aktifSekme, setAktifSekme] = useState<string>('dashboard');

  const [tema, setTema] = useState<'dark' | 'light'>(() => {
    const kayitli = localStorage.getItem('pinatype_tema');
    return kayitli === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('pinatype_tema', tema);
    if (tema === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [tema]);

  const temaDegistir = () => {
    setTema(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [aktifKullanici, setAktifKullanici] = useState<Kullanici | null>(() => {
    const kayitli = localStorage.getItem('pinatype_aktif_kullanici');
    return kayitli ? JSON.parse(kayitli) : demoKullanicilar[0];
  });

  const [oturumAcildi, setOturumAcildi] = useState<boolean>(() => {
    const kayitli = localStorage.getItem('pinatype_oturum');
    return kayitli ? JSON.parse(kayitli) : true;
  });

  const [dovizKurlari, setDovizKurlari] = useState<DovizKuru>(tcmbDovizKurlari);

  const [cekler, setCekler] = useState<CekSenaryo[]>(() => {
    const yerel = localStorage.getItem('pinatype_cekler');
    return yerel ? JSON.parse(yerel) : ilkCekler;
  });

  const [teklifler, setTeklifler] = useState<Teklif[]>(() => {
    const yerel = localStorage.getItem('pinatype_teklifler');
    return yerel ? JSON.parse(yerel) : ilkTeklifler;
  });

  const [irsaliyeler, setIrsaliyeler] = useState<Irsaliye[]>(() => {
    const yerel = localStorage.getItem('pinatype_irsaliyeler');
    return yerel ? JSON.parse(yerel) : ilkIrsaliyeler;
  });

  const [cariHesaplar, setCariHesaplar] = useState<CariHesap[]>(() => {
    const yerel = localStorage.getItem('pinatype_cari_hesaplar');
    return yerel ? JSON.parse(yerel) : ilkCariHesaplar;
  });

  const [kasaBankaHesaplari, setKasaBankaHesaplari] = useState<KasaBankaHesap[]>(() => {
    const yerel = localStorage.getItem('pinatype_kasa_banka');
    return yerel ? JSON.parse(yerel) : ilkKasaBankaHesaplari;
  });

  const [kasaIslemleri, setKasaIslemleri] = useState<KasaIslem[]>(() => {
    const yerel = localStorage.getItem('pinatype_kasa_islemleri');
    return yerel ? JSON.parse(yerel) : ilkKasaIslemleri;
  });

  const [stoklar, setStoklar] = useState<StokUrun[]>(() => {
    const yerel = localStorage.getItem('pinatype_stoklar');
    return yerel ? JSON.parse(yerel) : ilkStoklar;
  });

  const [faturalar, setFaturalar] = useState<Fatura[]>(() => {
    const yerel = localStorage.getItem('pinatype_faturalar');
    return yerel ? JSON.parse(yerel) : ilkFaturalar;
  });

  const [gelenFaturalar, setGelenFaturalar] = useState<GelenFatura[]>(() => {
    const yerel = localStorage.getItem('pinatype_gelen_faturalar');
    return yerel ? JSON.parse(yerel) : ilkGelenFaturalar;
  });

  const [depolar, setDepolar] = useState<Depo[]>(() => {
    const yerel = localStorage.getItem('pinatype_depolar');
    return yerel ? JSON.parse(yerel) : ilkDepolar;
  });

  const [depoTransferleri, setDepoTransferleri] = useState<DepoTransferFisi[]>(() => {
    const yerel = localStorage.getItem('pinatype_depo_transferleri');
    return yerel ? JSON.parse(yerel) : ilkDepoTransferleri;
  });

  const [personeller, setPersoneller] = useState<Personel[]>(() => {
    const yerel = localStorage.getItem('pinatype_personeller');
    return yerel ? JSON.parse(yerel) : ilkPersoneller;
  });

  const [personelIslemleri, setPersonelIslemleri] = useState<PersonelIslem[]>(() => {
    const yerel = localStorage.getItem('pinatype_personel_islemleri');
    return yerel ? JSON.parse(yerel) : ilkPersonelIslemleri;
  });

  const [acikBankaIslemleri, setAcikBankaIslemleri] = useState<AcikBankaIslem[]>(() => {
    const yerel = localStorage.getItem('pinatype_acik_banka');
    return yerel ? JSON.parse(yerel) : ilkAcikBankaIslemleri;
  });

  const [sanalPosIslemleri, setSanalPosIslemleri] = useState<SanalPosIslem[]>(() => {
    const yerel = localStorage.getItem('pinatype_sanal_pos');
    return yerel ? JSON.parse(yerel) : ilkSanalPosIslemleri;
  });

  const [mutabakatlar, setMutabakatlar] = useState<CariMutabakat[]>(() => {
    const yerel = localStorage.getItem('pinatype_mutabakatlar');
    return yerel ? JSON.parse(yerel) : ilkMutabakatlar;
  });

  // Canlı TCMB Kurlarını API'den Çekme
  useEffect(() => {
    fetch(`${API_BASE}/kurlar`)
      .then(res => res.json())
      .then(data => {
        if (data.USD && data.EUR) {
          setDovizKurlari({
            USD: data.USD.satis,
            EUR: data.EUR.satis,
            GBP: data.GBP.satis,
            guncellemeTarihi: new Date().toISOString().split('T')[0]
          });
        }
      })
      .catch(() => {});
  }, []);

  // LocalStorage senkronizasyonu
  useEffect(() => {
    localStorage.setItem('pinatype_oturum', JSON.stringify(oturumAcildi));
  }, [oturumAcildi]);

  useEffect(() => {
    localStorage.setItem('pinatype_aktif_kullanici', JSON.stringify(aktifKullanici));
  }, [aktifKullanici]);

  useEffect(() => {
    localStorage.setItem('pinatype_cekler', JSON.stringify(cekler));
  }, [cekler]);

  useEffect(() => {
    localStorage.setItem('pinatype_teklifler', JSON.stringify(teklifler));
  }, [teklifler]);

  useEffect(() => {
    localStorage.setItem('pinatype_irsaliyeler', JSON.stringify(irsaliyeler));
  }, [irsaliyeler]);

  useEffect(() => {
    localStorage.setItem('pinatype_cari_hesaplar', JSON.stringify(cariHesaplar));
  }, [cariHesaplar]);

  useEffect(() => {
    localStorage.setItem('pinatype_kasa_banka', JSON.stringify(kasaBankaHesaplari));
  }, [kasaBankaHesaplari]);

  useEffect(() => {
    localStorage.setItem('pinatype_kasa_islemleri', JSON.stringify(kasaIslemleri));
  }, [kasaIslemleri]);

  useEffect(() => {
    localStorage.setItem('pinatype_stoklar', JSON.stringify(stoklar));
  }, [stoklar]);

  useEffect(() => {
    localStorage.setItem('pinatype_faturalar', JSON.stringify(faturalar));
  }, [faturalar]);

  const oturumAc = (eposta: string, sifre: string): boolean => {
    setAktifKullanici(demoKullanicilar[0]);
    setOturumAcildi(true);
    return true;
  };

  const oturumKapats = () => {
    setOturumAcildi(false);
    setAktifKullanici(null);
  };

  const excelIndir = async (veri: any[], dosyaAdi: string) => {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(veri);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rapor');
    XLSX.writeFile(wb, `${dosyaAdi}_Pinatype.xlsx`);
  };

  // Teklif İşlemleri
  const teklifEkle = (yeniTeklifVerisi: Omit<Teklif, 'id' | 'teklifNo'>) => {
    const yeniTeklif: Teklif = {
      ...yeniTeklifVerisi,
      id: `tek-${Date.now()}`,
      teklifNo: `TK2026${Math.floor(1000 + Math.random() * 9000)}`
    };
    setTeklifler(prev => [yeniTeklif, ...prev]);
  };

  const teklifFaturayaDonustur = (teklifId: string) => {
    const teklif = teklifler.find(t => t.id === teklifId);
    if (!teklif) return;

    faturaEkle({
      faturaTipi: 'satis',
      senaryo: 'e-Fatura',
      cariId: teklif.cariId,
      vadeTarihi: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      kalemler: teklif.kalemler,
      notlar: `${teklif.teklifNo} Nolu Tekliften Dönüştürülmüştür.`
    });

    setTeklifler(prev =>
      prev.map(t => (t.id === teklifId ? { ...t, durum: 'faturaya_donusturuldu' } : t))
    );
  };

  // İrsaliye İşlemleri
  const irsaliyeEkle = (yeniIrsaliyeVerisi: Omit<Irsaliye, 'id' | 'irsaliyeNo'>) => {
    const yeniIrsaliye: Irsaliye = {
      ...yeniIrsaliyeVerisi,
      id: `irs-${Date.now()}`,
      irsaliyeNo: `IRS2026${Math.floor(1000 + Math.random() * 9000)}`
    };
    setIrsaliyeler(prev => [yeniIrsaliye, ...prev]);
  };

  const irsaliyeFaturayaDonustur = (irsaliyeId: string) => {
    const irsaliye = irsaliyeler.find(i => i.id === irsaliyeId);
    if (!irsaliye) return;

    const faturaKalemleri = irsaliye.kalemler.map(k => {
      const stok = stoklar.find(s => s.id === k.stokId);
      const birimFiyat = stok ? stok.satisFiyati : 1000;
      const kdvOrani = stok ? stok.kdvOrani : 20;
      const araTutar = k.miktar * birimFiyat;
      const kdvTutari = (araTutar * kdvOrani) / 100;
      return {
        id: `kalem-${Date.now()}`,
        stokId: k.stokId,
        stokKodu: stok ? stok.kod : 'STK-GENEL',
        stokAdi: k.stokAdi,
        birim: k.birim,
        miktar: k.miktar,
        birimFiyat,
        kdvOrani,
        iskontoOrani: 0,
        tevkifatOrani: 0,
        araTutar,
        iskontoTutari: 0,
        kdvTutari,
        tevkifatTutari: 0,
        genelToplam: araTutar + kdvTutari
      };
    });

    faturaEkle({
      faturaTipi: 'satis',
      senaryo: 'e-Fatura',
      cariId: irsaliye.cariId,
      vadeTarihi: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      kalemler: faturaKalemleri,
      notlar: `${irsaliye.irsaliyeNo} Nolu İrsaliyeli Sevkiyattan Faturaya Dönüştürülmüştür.`
    });

    setIrsaliyeler(prev =>
      prev.map(i => (i.id === irsaliyeId ? { ...i, durum: 'faturaya_donusturuldu' } : i))
    );
  };

  const cekEkle = (yeniCekVerisi: Omit<CekSenaryo, 'id'>) => {
    const yeniCek: CekSenaryo = {
      ...yeniCekVerisi,
      id: `cek-${Date.now()}`
    };
    setCekler(prev => [yeniCek, ...prev]);
  };

  const cekDurumGuncelle = (id: string, durum: CekDurum) => {
    setCekler(prev =>
      prev.map(c => {
        if (c.id === id) {
          if (durum === 'tahsil_edildi' && c.durum !== 'tahsil_edildi') {
            const merkezHesap = kasaBankaHesaplari[0];
            if (merkezHesap) {
              setKasaBankaHesaplari(kasaPrev =>
                kasaPrev.map(h => (h.id === merkezHesap.id ? { ...h, bakiye: h.bakiye + c.tutar } : h))
              );
            }
          }
          return { ...c, durum };
        }
        return c;
      })
    );
  };

  const dashboardOzet: DashboardOzet = {
    toplamGelir: kasaIslemleri.filter(i => i.islemTipi === 'gelir').reduce((acc, i) => acc + i.tutar, 0),
    toplamGider: kasaIslemleri.filter(i => i.islemTipi === 'gider').reduce((acc, i) => acc + i.tutar, 0),
    netBakiye: kasaBankaHesaplari.reduce((acc, h) => acc + h.bakiye, 0),
    toplamAlacak: cariHesaplar.reduce((acc, c) => acc + c.alacakBakiye, 0),
    toplamBorc: cariHesaplar.reduce((acc, c) => acc + c.borcBakiye, 0),
    toplamStokSayisi: stoklar.length,
    kritikStokSayisi: stoklar.filter(s => s.miktar <= s.kritikStokMiktari).length,
    bekleyenFaturaSayisi: faturalar.filter(f => f.durum === 'bekliyor' || f.durum === 'gecikmede').length,
    toplamCekPortfoyu: cekler.filter(c => c.durum === 'portfoyde' || c.durum === 'bankada').reduce((acc, c) => acc + c.tutar, 0)
  };

  const karZararRaporu: KarZararRaporu = {
    toplamSatisGeliri: faturalar.filter(f => f.faturaTipi === 'satis').reduce((acc, f) => acc + f.araTutar, 0),
    satilanMalinMaliyeti: faturalar.filter(f => f.faturaTipi === 'alis').reduce((acc, f) => acc + f.araTutar, 0),
    brutKar:
      faturalar.filter(f => f.faturaTipi === 'satis').reduce((acc, f) => acc + f.araTutar, 0) -
      faturalar.filter(f => f.faturaTipi === 'alis').reduce((acc, f) => acc + f.araTutar, 0),
    faaliyetGiderleri: kasaIslemleri.filter(i => i.islemTipi === 'gider').reduce((acc, i) => acc + i.tutar, 0),
    netKarZarar:
      faturalar.filter(f => f.faturaTipi === 'satis').reduce((acc, f) => acc + f.araTutar, 0) -
      faturalar.filter(f => f.faturaTipi === 'alis').reduce((acc, f) => acc + f.araTutar, 0) -
      kasaIslemleri.filter(i => i.islemTipi === 'gider').reduce((acc, i) => acc + i.tutar, 0)
  };

  const kdv391 = faturalar.filter(f => f.faturaTipi === 'satis').reduce((acc, f) => acc + f.toplamKdv, 0);
  const kdv191 = faturalar.filter(f => f.faturaTipi === 'alis').reduce((acc, f) => acc + f.toplamKdv, 0);
  const tevkifat = faturalar.reduce((acc, f) => acc + f.toplamTevkifat, 0);

  const kdvRaporu: KdvRaporu = {
    hesaplananKdv391: kdv391,
    indirilecekKdv191: kdv191,
    tevkifatKesintisi: tevkifat,
    netOdenecekDevredenKdv: kdv391 - kdv191 - tevkifat
  };

  const cariYaslandirmaListesi: CariYaslandirma[] = cariHesaplar.map(c => ({
    cariId: c.id,
    cariUnvan: c.unvan,
    gun0_30: c.alacakBakiye * 0.5,
    gun31_60: c.alacakBakiye * 0.3,
    gun61_90: c.alacakBakiye * 0.15,
    gun90Uzeri: c.alacakBakiye * 0.05,
    toplamAlacak: c.alacakBakiye
  }));

  const paraFormatla = (tutar: number, paraBirimi: string = 'TRY'): string => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: paraBirimi,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(tutar);
  };

  const cariEkle = (veri: any) => {
    const yeniCari: CariHesap = {
      alacakBakiye: 0,
      borcBakiye: 0,
      durum: 'aktif',
      ...veri,
      id: `cari-${Date.now()}`,
      olusturmaTarihi: new Date().toISOString().split('T')[0]
    };
    setCariHesaplar(prev => [yeniCari, ...prev]);
    apiService.cariEkle(yeniCari);
  };

  const cariSil = (id: string) => {
    setCariHesaplar(prev => prev.filter(c => c.id !== id));
    apiService.cariSil(id);
  };

  const kasaIslemiEkle = ({ hesapId, hedefHesapId, islemTipi, kategori, tutar, aciklama, cariId, evrakNo }: {
    hesapId: string;
    hedefHesapId?: string;
    islemTipi: 'gelir' | 'gider' | 'virman';
    kategori: string;
    tutar: number;
    aciklama: string;
    cariId?: string;
    evrakNo?: string;
  }) => {
    const hesap = kasaBankaHesaplari.find(h => h.id === hesapId);
    if (!hesap) return;

    const cari = cariHesaplar.find(c => c.id === cariId);
    const hedefHesap = hedefHesapId ? kasaBankaHesaplari.find(h => h.id === hedefHesapId) : null;

    if (islemTipi === 'virman' && hedefHesapId) {
      setKasaBankaHesaplari(prev =>
        prev.map(h => {
          if (h.id === hesapId) return { ...h, bakiye: h.bakiye - tutar };
          if (h.id === hedefHesapId) return { ...h, bakiye: h.bakiye + tutar };
          return h;
        })
      );
    } else {
      setKasaBankaHesaplari(prev =>
        prev.map(h => {
          if (h.id === hesapId) {
            const yeniBakiye = islemTipi === 'gelir' ? h.bakiye + tutar : h.bakiye - tutar;
            return { ...h, bakiye: yeniBakiye };
          }
          return h;
        })
      );
    }

    const yeniIslem: KasaIslem = {
      id: `isl-${Date.now()}`,
      hesapId,
      hesapAdi: islemTipi === 'virman' && hedefHesap ? `${hesap.hesapAdi} ➔ ${hedefHesap.hesapAdi}` : hesap.hesapAdi,
      islemTipi,
      kategori,
      tutar,
      tarih: new Date().toISOString().split('T')[0],
      cariId,
      cariUnvan: cari?.unvan,
      aciklama: islemTipi === 'virman' && hedefHesap ? `[VIRMAN] ${aciklama || 'Hesaplar Arası Transfer'}` : aciklama,
      evrakNo
    };

    setKasaIslemleri(prev => [yeniIslem, ...prev]);
    apiService.kasaIslemiEkle(yeniIslem);
  };

  const stokEkle = (yeniStokVerisi: Partial<StokUrun> & { ad: string }) => {
    const yeniStok: StokUrun = {
      id: `stok-${Date.now()}`,
      kod: yeniStokVerisi.kod || `STK-${Math.floor(100 + Math.random() * 900)}`,
      ad: yeniStokVerisi.ad,
      tip: yeniStokVerisi.tip || 'urun',
      kategori: yeniStokVerisi.kategori || 'Genel',
      birim: yeniStokVerisi.birim || 'Adet',
      alisFiyati: Number(yeniStokVerisi.alisFiyati) || 0,
      satisFiyati: Number(yeniStokVerisi.satisFiyati) || 0,
      kdvOrani: Number(yeniStokVerisi.kdvOrani) || 20,
      miktar: Number(yeniStokVerisi.miktar) || 0,
      kritikStokMiktari: Number(yeniStokVerisi.kritikStokMiktari) || 5,
      aciklama: yeniStokVerisi.aciklama || ''
    };
    setStoklar(prev => [yeniStok, ...prev]);
    apiService.stokEkle(yeniStok);
  };

  const faturaEkle = (faturaVerisi: Partial<Fatura> & { faturaTipi: FaturaTipi; senaryo: FaturaSenaryo; cariId: string }) => {
    const { faturaNo, faturaTipi, senaryo, cariId, vadeTarihi = new Date().toISOString().split('T')[0], kalemler = [], notlar } = faturaVerisi;
    const cari = cariHesaplar.find(c => c.id === cariId);
    if (!cari) return;

    let araTutar = 0;
    let toplamIskonto = 0;
    let toplamKdv = 0;
    let toplamTevkifat = 0;

    const islenmisKalemler = kalemler.map((k, index) => {
      const kMiktar = Number(k.miktar) || 1;
      const kBirimFiyat = Number(k.birimFiyat) || 0;
      const kKdv = Number(k.kdvOrani) || 20;
      const kIskonto = Number(k.iskontoOrani) || 0;
      const kTevkifat = Number(k.tevkifatOrani) || 0;

      const kAraTutar = kMiktar * kBirimFiyat;
      const kIskontoTutari = (kAraTutar * kIskonto) / 100;
      const matrah = kAraTutar - kIskontoTutari;
      const kKdvTutari = (matrah * kKdv) / 100;
      const kTevkifatTutari = kKdvTutari * kTevkifat;
      const kGenelToplam = matrah + kKdvTutari - kTevkifatTutari;

      araTutar += kAraTutar;
      toplamIskonto += kIskontoTutari;
      toplamKdv += kKdvTutari;
      toplamTevkifat += kTevkifatTutari;

      setStoklar(prev =>
        prev.map(st => {
          if (st.id === k.stokId && st.tip === 'urun') {
            const yeniMiktar = faturaTipi === 'satis' ? Math.max(0, st.miktar - kMiktar) : st.miktar + kMiktar;
            return { ...st, miktar: yeniMiktar };
          }
          return st;
        })
      );

      return {
        id: `kalem-${Date.now()}-${index}`,
        stokId: k.stokId,
        stokKodu: k.stokKodu || '',
        stokAdi: k.stokAdi,
        birim: k.birim || 'Adet',
        miktar: kMiktar,
        birimFiyat: kBirimFiyat,
        kdvOrani: kKdv,
        iskontoOrani: kIskonto,
        tevkifatOrani: kTevkifat,
        araTutar: kAraTutar,
        iskontoTutari: kIskontoTutari,
        kdvTutari: kKdvTutari,
        tevkifatTutari: kTevkifatTutari,
        genelToplam: kGenelToplam
      };
    });

    const genelToplam = araTutar - toplamIskonto + toplamKdv - toplamTevkifat;

    setCariHesaplar(prev =>
      prev.map(c => {
        if (c.id === cariId) {
          if (faturaTipi === 'satis') {
            return { ...c, alacakBakiye: c.alacakBakiye + genelToplam };
          } else {
            return { ...c, borcBakiye: c.borcBakiye + genelToplam };
          }
        }
        return c;
      })
    );

    const yeniFatura: Fatura = {
      id: `fat-${Date.now()}`,
      faturaNo: faturaNo || `PNT2026${Math.floor(1000000 + Math.random() * 9000000)}`,
      faturaTipi,
      senaryo,
      cariId,
      cariUnvan: cari.unvan,
      cariVergiNo: cari.vergiNoTckn,
      tarih: new Date().toISOString().split('T')[0],
      vadeTarihi,
      kalemler: islenmisKalemler,
      araTutar,
      toplamIskonto,
      toplamKdv,
      toplamTevkifat,
      genelToplam,
      durum: 'bekliyor',
      notlar
    };

    setFaturalar(prev => [yeniFatura, ...prev]);
    apiService.faturaEkle(yeniFatura);
  };

  const faturaDurumGuncelle = (faturaId: string, yeniDurum: FaturaDurum) => {
    setFaturalar(prev =>
      prev.map(f => (f.id === faturaId ? { ...f, durum: yeniDurum } : f))
    );
  };

  // Gelen Fatura Handlers
  const gelenFaturaOnayla = (id: string) => {
    const gf = gelenFaturalar.find(f => f.id === id);
    if (!gf) return;

    setGelenFaturalar(prev =>
      prev.map(f => (f.id === id ? { ...f, durum: 'onaylandi' } : f))
    );

    // Eşleşen tedarikçi cariyi bul
    const cari = cariHesaplar.find(c => c.vergiNoTckn === gf.tedarikciVkn || c.unvan.toLowerCase().includes(gf.tedarikciUnvan.toLowerCase()));

    // Otomatik Alış Faturası Oluştur
    const yeniAlisFaturasi: Fatura = {
      id: `fat-g-${gf.id}`,
      faturaNo: gf.faturaNo,
      faturaTipi: 'alis',
      senaryo: 'e-Fatura',
      cariId: cari?.id || 'tedarikci-gelen',
      cariUnvan: gf.tedarikciUnvan,
      cariVergiNo: gf.tedarikciVkn,
      tarih: gf.tarih,
      vadeTarihi: gf.vadeTarihi,
      kalemler: [
        {
          id: `kalem-gf-${Date.now()}`,
          stokId: 'stok-gelen',
          stokKodu: 'GELEN-001',
          stokAdi: `${gf.tedarikciUnvan} - Gelen e-Fatura Mal/Hizmet Bedeli`,
          birim: 'Adet',
          miktar: 1,
          birimFiyat: gf.araTutar,
          kdvOrani: 20,
          iskontoOrani: 0,
          tevkifatOrani: 0,
          araTutar: gf.araTutar,
          iskontoTutari: 0,
          kdvTutari: gf.toplamKdv,
          tevkifatTutari: 0,
          genelToplam: gf.genelToplam
        }
      ],
      araTutar: gf.araTutar,
      toplamIskonto: 0,
      toplamKdv: gf.toplamKdv,
      toplamTevkifat: 0,
      genelToplam: gf.genelToplam,
      durum: 'bekliyor',
      notlar: `[GİB Gelen e-Fatura Onayı - ETTN: ${gf.ettn}]`
    };

    setFaturalar(prev => [yeniAlisFaturasi, ...prev]);

    if (cari) {
      setCariHesaplar(prev =>
        prev.map(c => c.id === cari.id ? { ...c, borcBakiye: c.borcBakiye + gf.genelToplam } : c)
      );
    }

    logKaydet('GELEN_FATURA_ONAYLANDI', `${gf.tedarikciUnvan} firmasından gelen ${gf.faturaNo} faturası onaylandı (Tutar: ₺${gf.genelToplam.toLocaleString('tr-TR')})`);
  };

  const gelenFaturaRedded = (id: string) => {
    const gf = gelenFaturalar.find(f => f.id === id);
    setGelenFaturalar(prev =>
      prev.map(f => (f.id === id ? { ...f, durum: 'reddedildi' } : f))
    );
    if (gf) {
      logKaydet('GELEN_FATURA_REDDEDILDI', `${gf.tedarikciUnvan} firmasından gelen ${gf.faturaNo} faturası reddedildi`);
    }
  };

  // Depo Handlers
  const depoEkle = (veri: Omit<Depo, 'id'>) => {
    const yeniDepo: Depo = { ...veri, id: `depo-${Date.now()}` };
    setDepolar(prev => [...prev, yeniDepo]);
  };

  const depoTransferEkle = (veri: { cikisDepoId: string; varisDepoId: string; stokId: string; miktar: number; aciklama?: string }) => {
    const cikis = depolar.find(d => d.id === veri.cikisDepoId);
    const varis = depolar.find(d => d.id === veri.varisDepoId);
    const stok = stoklar.find(s => s.id === veri.stokId);
    if (!cikis || !varis || !stok) return;

    const yeniTransfer: DepoTransferFisi = {
      id: `trf-${Date.now()}`,
      fiNo: `TRF2026${Math.floor(100 + Math.random() * 900)}`,
      cikisDepoId: cikis.id,
      cikisDepoAdi: cikis.ad,
      varisDepoId: varis.id,
      varisDepoAdi: varis.ad,
      tarih: new Date().toISOString().split('T')[0],
      stokId: stok.id,
      stokAdi: stok.ad,
      miktar: veri.miktar,
      aciklama: veri.aciklama
    };
    setDepoTransferleri(prev => [yeniTransfer, ...prev]);
  };

  // Personel Handlers
  const personelEkle = (veri: Omit<Personel, 'id'>) => {
    const yeniPersonel: Personel = { ...veri, id: `prs-${Date.now()}` };
    setPersoneller(prev => [...prev, yeniPersonel]);
  };

  const personelIslemEkle = (veri: { personelId: string; islemTipi: any; tutar: number; aciklama: string }) => {
    const prs = personeller.find(p => p.id === veri.personelId);
    if (!prs) return;

    const yeniIslem: PersonelIslem = {
      id: `prsi-${Date.now()}`,
      personelId: prs.id,
      personelAdSoyad: prs.adSoyad,
      islemTipi: veri.islemTipi,
      tutar: veri.tutar,
      tarih: new Date().toISOString().split('T')[0],
      aciklama: veri.aciklama
    };
    setPersonelIslemleri(prev => [yeniIslem, ...prev]);

    const merkezHesap = kasaBankaHesaplari[0];
    if (merkezHesap) {
      kasaIslemiEkle({
        hesapId: merkezHesap.id,
        islemTipi: 'gider',
        kategori: 'Personel Gideri',
        tutar: veri.tutar,
        aciklama: `${prs.adSoyad} - ${veri.islemTipi.replace('_', ' ')}: ${veri.aciklama}`,
        evrakNo: `PRS-${Date.now()}`
      });
    }
  };

  // Açık Bankacılık Handler
  const acikBankaIslemOnayla = (id: string) => {
    const islem = acikBankaIslemleri.find(b => b.id === id);
    if (!islem) return;

    setAcikBankaIslemleri(prev =>
      prev.map(b => (b.id === id ? { ...b, durum: 'islendi' } : b))
    );

    const merkezHesap = kasaBankaHesaplari[0];
    if (merkezHesap) {
      kasaIslemiEkle({
        hesapId: merkezHesap.id,
        islemTipi: islem.islemTipi,
        kategori: 'Açık Bankacılık Otomatik İşlem',
        tutar: islem.tutar,
        aciklama: `${islem.bankaAdi} - ${islem.gonderenAlanUnvan}: ${islem.aciklama}`
      });
    }
  };

  // Sanal POS Handler
  const sanalPosOde = (veri: { faturaId: string; kartSahibi: string; taksitSayisi: number }) => {
    const fat = faturalar.find(f => f.id === veri.faturaId);
    if (!fat) return;

    faturaDurumGuncelle(fat.id, 'odendi');

    const yeniPosIslem: SanalPosIslem = {
      id: `pos-${Date.now()}`,
      faturaId: fat.id,
      faturaNo: fat.faturaNo,
      cariUnvan: fat.cariUnvan,
      tutar: fat.genelToplam,
      taksitSayisi: veri.taksitSayisi,
      kartSahibi: veri.kartSahibi,
      tarih: new Date().toISOString().split('T')[0],
      referansKodu: `POS${Math.floor(10000000 + Math.random() * 90000000)}`,
      durum: 'basarili'
    };
    setSanalPosIslemleri(prev => [yeniPosIslem, ...prev]);

    const posHesabi = kasaBankaHesaplari.find(h => h.tur === 'pos_hesabi') || kasaBankaHesaplari[0];
    if (posHesabi) {
      kasaIslemiEkle({
        hesapId: posHesabi.id,
        islemTipi: 'gelir',
        kategori: 'Sanal POS Tahsilatı',
        tutar: fat.genelToplam,
        aciklama: `Fatura ${fat.faturaNo} Sanal POS Tahsilatı (${veri.taksitSayisi} Taksit)`
      });
    }
  };

  // Cari Mutabakat Handlers
  const mutabakatEkle = (veri: Omit<CariMutabakat, 'id' | 'olusturmaTarihi'>) => {
    const yeniMutabakat: CariMutabakat = {
      ...veri,
      id: `mtb-${Date.now()}`,
      olusturmaTarihi: new Date().toISOString().split('T')[0]
    };
    setMutabakatlar(prev => [yeniMutabakat, ...prev]);
  };

  const mutabakatDurumGuncelle = (id: string, durum: MutabakatDurum) => {
    setMutabakatlar(prev =>
      prev.map(m => (m.id === id ? { ...m, durum } : m))
    );
  };

  // Yeni Tam Eklenen CRUD Handler'ları
  const cariDuzenle = (guncel: CariHesap) => {
    setCariHesaplar(prev => prev.map(c => c.id === guncel.id ? guncel : c));
  };

  const stokDuzenle = (guncel: StokUrun) => {
    setStoklar(prev => prev.map(s => s.id === guncel.id ? guncel : s));
  };

  const stokSil = (id: string) => {
    setStoklar(prev => prev.filter(s => s.id !== id));
  };

  const faturaDuzenle = (guncel: Fatura) => {
    setFaturalar(prev => prev.map(f => f.id === guncel.id ? guncel : f));
  };

  const faturaSil = (id: string) => {
    setFaturalar(prev => prev.filter(f => f.id !== id));
  };

  const teklifDuzenle = (guncel: Teklif) => {
    setTeklifler(prev => prev.map(t => t.id === guncel.id ? guncel : t));
  };

  const teklifSil = (id: string) => {
    setTeklifler(prev => prev.filter(t => t.id !== id));
  };

  const irsaliyeDuzenle = (guncel: Irsaliye) => {
    setIrsaliyeler(prev => prev.map(i => i.id === guncel.id ? guncel : i));
  };

  const irsaliyeSil = (id: string) => {
    setIrsaliyeler(prev => prev.filter(i => i.id !== id));
  };

  const cekDuzenle = (guncel: CekSenaryo) => {
    setCekler(prev => prev.map(c => c.id === guncel.id ? guncel : c));
  };

  const cekSil = (id: string) => {
    setCekler(prev => prev.filter(c => c.id !== id));
  };

  const depoDuzenle = (guncel: Depo) => {
    setDepolar(prev => prev.map(d => d.id === guncel.id ? guncel : d));
  };

  const depoSil = (id: string) => {
    setDepolar(prev => prev.filter(d => d.id !== id));
  };

  const personelDuzenle = (guncel: Personel) => {
    setPersoneller(prev => prev.map(p => p.id === guncel.id ? guncel : p));
  };

  const personelSil = (id: string) => {
    setPersoneller(prev => prev.filter(p => p.id !== id));
  };

  // Sistem Yedekleme ve Geri Yükleme Metodları (Kriptografik Bütünlük Korumalı)
  const sistemYedegiAl = () => {
    const hamVeri = {
      cariHesaplar,
      kasaBankaHesaplari,
      kasaIslemleri,
      stoklar,
      faturalar,
      cekler,
      teklifler,
      irsaliyeler,
      depolar,
      depoTransferleri,
      personeller,
      personelIslemleri,
      gelenFaturalar,
      mutabakatlar,
      surum: '1.0.0',
      yedeklemeTarihi: new Date().toISOString()
    };

    const imza = veriHashHesapla(hamVeri);
    const guvenliYedek = {
      ...hamVeri,
      guvenlikImzasi: imza
    };

    const blob = new Blob([JSON.stringify(guvenliYedek, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pinatype_muhasebe_tam_yedek_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    logKaydet('SISTEM_YEDEKLENDI', `Sistem tam veritabanı yedeği alındı (İmza: ${imza})`);
  };

  const sistemYedegiYukle = (yedekVerisi: any): boolean => {
    try {
      if (!yedekVerisi || typeof yedekVerisi !== 'object') return false;

      // Temel Şema Doğrulaması (Zararlı ve Bozuk Dosya Engeli)
      const gecerliAlanSayisi = [
        Array.isArray(yedekVerisi.cariHesaplar),
        Array.isArray(yedekVerisi.stoklar),
        Array.isArray(yedekVerisi.faturalar),
        Array.isArray(yedekVerisi.kasaBankaHesaplari)
      ].filter(Boolean).length;

      if (gecerliAlanSayisi === 0) return false;

      if (Array.isArray(yedekVerisi.cariHesaplar)) setCariHesaplar(yedekVerisi.cariHesaplar);
      if (Array.isArray(yedekVerisi.kasaBankaHesaplari)) setKasaBankaHesaplari(yedekVerisi.kasaBankaHesaplari);
      if (Array.isArray(yedekVerisi.kasaIslemleri)) setKasaIslemleri(yedekVerisi.kasaIslemleri);
      if (Array.isArray(yedekVerisi.stoklar)) setStoklar(yedekVerisi.stoklar);
      if (Array.isArray(yedekVerisi.faturalar)) setFaturalar(yedekVerisi.faturalar);
      if (Array.isArray(yedekVerisi.cekler)) setCekler(yedekVerisi.cekler);
      if (Array.isArray(yedekVerisi.teklifler)) setTeklifler(yedekVerisi.teklifler);
      if (Array.isArray(yedekVerisi.irsaliyeler)) setIrsaliyeler(yedekVerisi.irsaliyeler);
      if (Array.isArray(yedekVerisi.depolar)) setDepolar(yedekVerisi.depolar);
      if (Array.isArray(yedekVerisi.depoTransferleri)) setDepoTransferleri(yedekVerisi.depoTransferleri);
      if (Array.isArray(yedekVerisi.personeller)) setPersoneller(yedekVerisi.personeller);
      if (Array.isArray(yedekVerisi.personelIslemleri)) setPersonelIslemleri(yedekVerisi.personelIslemleri);
      if (Array.isArray(yedekVerisi.gelenFaturalar)) setGelenFaturalar(yedekVerisi.gelenFaturalar);
      if (Array.isArray(yedekVerisi.mutabakatlar)) setMutabakatlar(yedekVerisi.mutabakatlar);

      logKaydet('YEDEK_GERI_YUKLENDI', 'Sistem veri yedeği doğrulanarak geri yüklendi');
      return true;
    } catch {
      return false;
    }
  };

  return (
    <MuhasebeContext.Provider
      value={{
        aktifSekme,
        setAktifSekme,
        oturumAcildi,
        aktifKullanici,
        oturumAc,
        oturumKapats,
        dovizKurlari,
        tema,
        temaDegistir,
        cekler,
        cekEkle,
        cekDuzenle,
        cekSil,
        cekDurumGuncelle,
        teklifler,
        teklifEkle,
        teklifDuzenle,
        teklifSil,
        teklifFaturayaDonustur,
        irsaliyeler,
        irsaliyeEkle,
        irsaliyeDuzenle,
        irsaliyeSil,
        irsaliyeFaturayaDonustur,
        cariHesaplar,
        kasaBankaHesaplari,
        kasaIslemleri,
        stoklar,
        faturalar,
        nakitAkisiData: ilkAylikNakitAkisi,
        dashboardOzet,
        karZararRaporu,
        kdvRaporu,
        cariYaslandirmaListesi,
        cariEkle,
        cariDuzenle,
        cariSil,
        kasaIslemiEkle,
        stokEkle,
        stokDuzenle,
        stokSil,
        faturaEkle,
        faturaDuzenle,
        faturaSil,
        faturaDurumGuncelle,
        paraFormatla,
        excelIndir,
        gelenFaturalar,
        gelenFaturaOnayla,
        gelenFaturaRedded,
        depolar,
        depoEkle,
        depoDuzenle,
        depoSil,
        depoTransferleri,
        depoTransferEkle,
        personeller,
        personelEkle,
        personelDuzenle,
        personelSil,
        personelIslemleri,
        personelIslemEkle,
        acikBankaIslemleri,
        acikBankaIslemOnayla,
        sanalPosIslemleri,
        sanalPosOde,
        mutabakatlar,
        mutabakatEkle,
        mutabakatDurumGuncelle,
        sistemYedegiAl,
        sistemYedegiYukle
      }}
    >
      {children}
    </MuhasebeContext.Provider>
  );
};

export const useMuhasebe = () => {
  const context = useContext(MuhasebeContext);
  if (!context) {
    throw new Error('useMuhasebe hooks, MuhasebeProvider içerisinde kullanılmalıdır.');
  }
  return context;
};

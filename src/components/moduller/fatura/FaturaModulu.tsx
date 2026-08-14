import React, { useState } from 'react';
import {
  FileText,
  PlusCircle,
  Search,
  Eye,
  Printer,
  Trash2,
  X,
  Building,
  Calendar,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Download,
  AlertTriangle,
  FileSpreadsheet,
  CheckSquare,
  Square,
  QrCode
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { Fatura, FaturaDurum, FaturaTipi, FaturaSenaryo, BirimTipi } from '../../../types/muhasebe';
import { Logo } from '../../layout/Logo';
import { gibUblXmlOlustur } from '../../../utils/dogrulama';
import { faturaPdfYazdir, xmlDosyasiIndir } from '../../../utils/pdfYazdir';

export const FaturaModulu: React.FC = () => {
  const { faturalar, cariHesaplar, stoklar, faturaEkle, faturaSil, faturaDurumGuncelle, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [seciliSekme, setSeciliSekme] = useState<FaturaTipi>('satis');
  const [aramaMetni, setAramaMetni] = useState('');
  const [modalAcik, setModalAcik] = useState(false);
  const [seciliFaturaOnizleme, setSeciliFaturaOnizleme] = useState<Fatura | null>(null);

  const handlePdfYazdir = (fatura: Fatura) => {
    faturaPdfYazdir(fatura);
    toastEkle('Fatura PDF yazdırma penceresi açıldı', 'info');
  };

  // Tarih Aralığı Filtresi State
  const [baslangicTarihi, setBaslangicTarihi] = useState('');
  const [bitisTarihi, setBitisTarihi] = useState('');

  // Çoklu Seçim (Bulk Action Checkboxes) State
  const [seciliFaturaIdleri, setSeciliFaturaIdleri] = useState<string[]>([]);

  // Sıralama & Sayfalama State
  const [siralaAlani, setSiralaAlani] = useState<'faturaNo' | 'tarih' | 'genelToplam'>('tarih');
  const [siralaYon, setSiralaYon] = useState<'asc' | 'desc'>('desc');
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Fatura Oluşturucu Form State
  const [cariId, setCariId] = useState('');
  const [senaryo, setSenaryo] = useState<FaturaSenaryo>('e-Fatura');
  const [vadeTarihi, setVadeTarihi] = useState(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);
  const [notlar, setNotlar] = useState('');

  // Kalemler State
  const [kalemler, setKalemler] = useState<
    Array<{
      stokId: string;
      stokKodu: string;
      stokAdi: string;
      birim: BirimTipi;
      miktar: number;
      birimFiyat: number;
      kdvOrani: number;
      iskontoOrani: number;
      tevkifatOrani: number;
    }>
  >([
    {
      stokId: stoklar[0]?.id || '',
      stokKodu: stoklar[0]?.kod || 'STK-001',
      stokAdi: stoklar[0]?.ad || 'Ürün',
      birim: (stoklar[0]?.birim as BirimTipi) || 'Adet',
      miktar: 1,
      birimFiyat: stoklar[0]?.satisFiyati || 100,
      kdvOrani: stoklar[0]?.kdvOrani || 20,
      iskontoOrani: 0,
      tevkifatOrani: 0
    }
  ]);

  // Filtreleme & Sıralama
  const filtrelenmisFaturalar = faturalar
    .filter(f => f.faturaTipi === seciliSekme)
    .filter(f => {
      const aramaUygun =
        f.faturaNo.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        f.cariUnvan.toLowerCase().includes(aramaMetni.toLowerCase());

      let tarihUygun = true;
      if (baslangicTarihi) tarihUygun = tarihUygun && f.tarih >= baslangicTarihi;
      if (bitisTarihi) tarihUygun = tarihUygun && f.tarih <= bitisTarihi;

      return aramaUygun && tarihUygun;
    })
    .sort((a, b) => {
      if (siralaAlani === 'faturaNo') {
        return siralaYon === 'asc' ? a.faturaNo.localeCompare(b.faturaNo) : b.faturaNo.localeCompare(a.faturaNo);
      }
      if (siralaAlani === 'tarih') {
        return siralaYon === 'asc' ? a.tarih.localeCompare(b.tarih) : b.tarih.localeCompare(a.tarih);
      }
      if (siralaAlani === 'genelToplam') {
        return siralaYon === 'asc' ? a.genelToplam - b.genelToplam : b.genelToplam - a.genelToplam;
      }
      return 0;
    });

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisFaturalar.length / satirSayisi));
  const mevcutSayfaFaturalar = filtrelenmisFaturalar.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const handleSirala = (alan: 'faturaNo' | 'tarih' | 'genelToplam') => {
    if (siralaAlani === alan) {
      setSiralaYon(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSiralaAlani(alan);
      setSiralaYon('desc');
    }
  };

  // Toplu Seçim Yardımcıları
  const tumunuSecToggle = () => {
    if (seciliFaturaIdleri.length === mevcutSayfaFaturalar.length) {
      setSeciliFaturaIdleri([]);
    } else {
      setSeciliFaturaIdleri(mevcutSayfaFaturalar.map(f => f.id));
    }
  };

  const tekSecToggle = (id: string) => {
    setSeciliFaturaIdleri(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleTopluTahsilEt = () => {
    seciliFaturaIdleri.forEach(id => {
      faturaDurumGuncelle(id, 'odendi');
    });
    toastEkle(`${seciliFaturaIdleri.length} faturaları toplu olarak tahsil edildi.`, 'success');
    setSeciliFaturaIdleri([]);
  };

  const handleTopluExcel = () => {
    const secilenler = faturalar.filter(f => seciliFaturaIdleri.includes(f.id));
    const aktarilacak = secilenler.map(f => ({
      'Fatura No': f.faturaNo,
      'Cari Unvanı': f.cariUnvan,
      'Senaryo': f.senaryo,
      'Tarih': f.tarih,
      'Vade Tarihi': f.vadeTarihi,
      'Genel Toplam': f.genelToplam,
      'Durum': f.durum.toUpperCase()
    }));
    excelIndir(aktarilacak, `Secilen_Faturalar_${Date.now()}`);
    toastEkle(`${secilenler.length} adet seçili fatura Excel'e aktarıldı.`, 'success');
  };

  const handleTopluYazdir = () => {
    const secilenler = faturalar.filter(f => seciliFaturaIdleri.includes(f.id));
    secilenler.forEach((fat, i) => {
      setTimeout(() => faturaPdfYazdir(fat), i * 300);
    });
    toastEkle(`${secilenler.length} adet fatura yazdırma penceresine aktarıldı.`, 'info');
  };

  // Kalem Ekleme ve Güncelleme
  const kalemEkle = () => {
    const ilkStok = stoklar[0];
    setKalemler(prev => [
      ...prev,
      {
        stokId: ilkStok?.id || '',
        stokKodu: ilkStok?.kod || '',
        stokAdi: ilkStok?.ad || '',
        birim: ilkStok?.birim || 'Adet',
        miktar: 1,
        birimFiyat: seciliSekme === 'satis' ? ilkStok?.satisFiyati || 100 : ilkStok?.alisFiyati || 80,
        kdvOrani: ilkStok?.kdvOrani || 20,
        iskontoOrani: 0,
        tevkifatOrani: 0
      }
    ]);
  };

  const kalemStokDegistir = (index: number, stokId: string) => {
    const stok = stoklar.find(s => s.id === stokId);
    if (!stok) return;

    setKalemler(prev =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              stokId: stok.id,
              stokKodu: stok.kod,
              stokAdi: stok.ad,
              birim: stok.birim,
              birimFiyat: seciliSekme === 'satis' ? stok.satisFiyati : stok.alisFiyati,
              kdvOrani: stok.kdvOrani
            }
          : item
      )
    );
  };

  // Fatura Dip Hesapları
  const araTutar = kalemler.reduce((toplam, k) => toplam + k.miktar * k.birimFiyat, 0);
  const toplamKdv = kalemler.reduce((toplam, k) => {
    const kAra = k.miktar * k.birimFiyat;
    return toplam + (kAra * k.kdvOrani) / 100;
  }, 0);
  const genelToplam = araTutar + toplamKdv;

  const handleSubmitFatura = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cariId) return;

    const cari = cariHesaplar.find(c => c.id === cariId);
    if (!cari) return;

    const hazirKalemler = kalemler.map((k, i) => {
      const kAra = k.miktar * k.birimFiyat;
      const kKdv = (kAra * k.kdvOrani) / 100;
      return {
        id: `kalem-${Date.now()}-${i}`,
        stokId: k.stokId,
        stokKodu: k.stokKodu,
        stokAdi: k.stokAdi,
        birim: k.birim,
        miktar: k.miktar,
        birimFiyat: k.birimFiyat,
        kdvOrani: k.kdvOrani,
        iskontoOrani: k.iskontoOrani,
        tevkifatOrani: k.tevkifatOrani,
        araTutar: kAra,
        iskontoTutari: 0,
        kdvTutari: kKdv,
        tevkifatTutari: 0,
        genelToplam: kAra + kKdv
      };
    });

    const faturaNo = `PNT2026${Math.floor(1000000 + Math.random() * 9000000)}`;

    faturaEkle({
      faturaNo,
      faturaTipi: seciliSekme,
      senaryo,
      cariId: cari.id,
      cariUnvan: cari.unvan,
      cariVergiNo: cari.vergiNoTckn,
      tarih: new Date().toISOString().split('T')[0],
      vadeTarihi: vadeTarihi || new Date().toISOString().split('T')[0],
      kalemler: hazirKalemler,
      araTutar,
      toplamIskonto: 0,
      toplamKdv,
      toplamTevkifat: 0,
      genelToplam,
      durum: 'bekliyor',
      notlar
    });

    toastEkle(`${faturaNo} numaralı e-Fatura resmi olarak düzenlendi.`, 'success');
    setModalAcik(false);
    setCariId('');
    setKalemler([]);
  };

  const handleDurumGuncelle = (id: string, faturaNo: string, yeniDurum: FaturaDurum) => {
    faturaDurumGuncelle(id, yeniDurum);
    toastEkle(`${faturaNo} faturasının durumu güncellendi.`, 'info');
  };

  const handleXmlIndir = (fatura: Fatura) => {
    const xmlIcerik = gibUblXmlOlustur(fatura);
    xmlDosyasiIndir(`GIB_UBL_TR_${fatura.faturaNo}`, xmlIcerik);
    toastEkle(`${fatura.faturaNo} resmi GİB UBL-TR XML dosyası indirildi.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık ve Butonlar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <FileText className="text-[#C71140]" />
            e-Fatura & Fatura Yönetimi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            GİB UBL-TR standartlarında satış ve alış faturaları düzenleyin, vadeleri ve tahsilatları izleyin.
          </p>
        </div>

        <button onClick={() => setModalAcik(true)} className="btn-pinatype text-xs">
          <PlusCircle size={16} />
          Yeni Fatura Oluştur
        </button>
      </div>

      {/* Tab, Arama ve Tarih Filtre Barı */}
      <div className="pinatype-kart p-4 flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setSeciliSekme('satis'); setSayfa(1); setSeciliFaturaIdleri([]); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              seciliSekme === 'satis'
                ? 'bg-gradient-to-r from-[#C71140] to-[#9E0D33] text-white shadow-lg'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Satış Faturaları (Giden)
          </button>
          <button
            onClick={() => { setSeciliSekme('alis'); setSayfa(1); setSeciliFaturaIdleri([]); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              seciliSekme === 'alis'
                ? 'bg-gradient-to-r from-[#C71140] to-[#9E0D33] text-white shadow-lg'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Alış Faturaları (Gelen)
          </button>
        </div>

        {/* Tarih Aralığı Filtresi */}
        <div className="flex items-center gap-2 text-xs">
          <Calendar size={14} className="text-[#C71140]" />
          <input
            type="date"
            value={baslangicTarihi}
            onChange={e => setBaslangicTarihi(e.target.value)}
            className="pinatype-input py-1 text-xs"
            title="Başlangıç Tarihi"
          />
          <span className="text-slate-500">-</span>
          <input
            type="date"
            value={bitisTarihi}
            onChange={e => setBitisTarihi(e.target.value)}
            className="pinatype-input py-1 text-xs"
            title="Bitiş Tarihi"
          />
          {(baslangicTarihi || bitisTarihi) && (
            <button
              onClick={() => { setBaslangicTarihi(''); setBitisTarihi(''); }}
              className="text-slate-400 hover:text-white"
              title="Filtreyi Temizle"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
          <input
            type="text"
            value={aramaMetni}
            onChange={e => { setAramaMetni(e.target.value); setSayfa(1); }}
            placeholder="Fatura No veya Cari Unvan ara..."
            className="pinatype-input pinatype-input-icon text-xs"
          />
        </div>
      </div>

      {/* YÜZEN TOPLU İŞLEM BARI (Bulk Actions Bar) */}
      {seciliFaturaIdleri.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#C71140] text-white flex items-center justify-between gap-4 animate-scaleUp shadow-xl">
          <span className="text-xs font-bold flex items-center gap-2">
            <CheckSquare size={16} />
            {seciliFaturaIdleri.length} adet fatura seçildi.
          </span>
          <div className="flex items-center gap-3">
            <button onClick={handleTopluTahsilEt} className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-all">
              Toplu Tahsil Et
            </button>
            <button onClick={handleTopluYazdir} className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-all flex items-center gap-1">
              <Printer size={14} /> Toplu Yazdır
            </button>
            <button onClick={handleTopluExcel} className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-all flex items-center gap-1">
              <FileSpreadsheet size={14} /> Toplu Excel
            </button>
            <button onClick={() => setSeciliFaturaIdleri([])} className="text-white/80 hover:text-white text-xs font-semibold">
              Vazgeç
            </button>
          </div>
        </div>
      )}

      {/* Fatura Listesi Tablosu */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th className="w-10 text-center">
                  <button onClick={tumunuSecToggle} className="text-slate-400 hover:text-white">
                    {seciliFaturaIdleri.length === mevcutSayfaFaturalar.length && mevcutSayfaFaturalar.length > 0 ? (
                      <CheckSquare size={16} className="text-[#C71140]" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>
                <th onClick={() => handleSirala('faturaNo')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">
                    Fatura No <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th>Cari Unvanı / VKN</th>
                <th>Senaryo</th>
                <th onClick={() => handleSirala('tarih')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">
                    Tarih / Vade <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th>Tahsilat Durumu</th>
                <th onClick={() => handleSirala('genelToplam')} className="text-right cursor-pointer select-none">
                  <div className="flex items-center justify-end gap-1">
                    Genel Toplam <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaFaturalar.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">
                    Kayıtlı {seciliSekme === 'satis' ? 'satış' : 'alış'} faturası bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaFaturalar.map(fatura => {
                  const secili = seciliFaturaIdleri.includes(fatura.id);

                  return (
                    <tr key={fatura.id} className={secili ? 'bg-white/[0.04]' : ''}>
                      <td className="text-center whitespace-nowrap">
                        <button onClick={() => tekSecToggle(fatura.id)} className="text-slate-400 hover:text-white">
                          {secili ? <CheckSquare size={16} className="text-[#C71140]" /> : <Square size={16} />}
                        </button>
                      </td>
                      <td className="font-mono font-bold text-[#E0184A] whitespace-nowrap">{fatura.faturaNo}</td>
                      <td>
                        <span className="font-bold text-slate-100 block">{fatura.cariUnvan}</span>
                        <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">VKN: {fatura.cariVergiNo || '-'}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="rozet rozet-mavi">{fatura.senaryo}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="text-xs text-slate-200 font-mono block whitespace-nowrap">{fatura.tarih}</span>
                        <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">Vade: {fatura.vadeTarihi}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        {fatura.durum === 'odendi' && <span className="rozet rozet-yesil">Ödendi / Tahsil Edildi</span>}
                        {fatura.durum === 'bekliyor' && <span className="rozet rozet-sari">Ödeme Bekliyor</span>}
                        {fatura.durum === 'gecikmede' && <span className="rozet rozet-kirmizi">Vadesi Geçti</span>}
                        {fatura.durum === 'iptal' && <span className="rozet rozet-kirmizi">İptal Edildi</span>}
                      </td>
                      <td className="text-right font-extrabold text-white text-base whitespace-nowrap">
                        {paraFormatla(fatura.genelToplam)}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSeciliFaturaOnizleme(fatura)}
                            className="px-2.5 py-1 rounded-lg text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 text-xs font-medium transition-all flex items-center gap-1"
                          >
                            <Eye size={14} /> Görünüm
                          </button>
                          <button
                            onClick={() => handleXmlIndir(fatura)}
                            className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/20 transition-all"
                            title="GİB UBL-TR XML İndir"
                          >
                            <Download size={14} />
                          </button>
                          <button
                            onClick={() => {
                              faturaSil(fatura.id);
                              toastEkle(`${fatura.faturaNo} Numaralı Fatura Silindi!`, 'success');
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 transition-all"
                            title="Faturayı Sil"
                          >
                            <Trash2 size={14} />
                          </button>
                          {fatura.durum === 'bekliyor' && (
                            <button
                              onClick={() => handleDurumGuncelle(fatura.id, fatura.faturaNo, 'odendi')}
                              className="px-2.5 py-1 rounded-lg text-emerald-300 bg-emerald-500/20 hover:bg-emerald-500/30 text-xs font-bold transition-all"
                            >
                              Tahsil Et
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Sayfalama Barı */}
        {toplamSayfa > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400 select-none">
            <span>
              Toplam {filtrelenmisFaturalar.length} faturadan {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisFaturalar.length)} arası gösteriliyor.
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={sayfa === 1}
                onClick={() => setSayfa(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-mono font-bold text-white px-2 py-1 bg-white/10 rounded-md">
                {sayfa} / {toplamSayfa}
              </span>
              <button
                disabled={sayfa === toplamSayfa}
                onClick={() => setSayfa(p => Math.min(toplamSayfa, p + 1))}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* YENİ FATURA OLUŞTURMA MODALI */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-4xl p-6 space-y-6 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText size={18} className="text-[#E0184A]" />
                Yeni {seciliSekme === 'satis' ? 'Satış (Giden)' : 'Alış (Gelen)'} Faturası Kes
              </h3>
              <button onClick={() => setModalAcik(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitFatura} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Müşteri (Cari Hesap) *</label>
                  <select
                    required
                    value={cariId}
                    onChange={e => setCariId(e.target.value)}
                    className="pinatype-select text-xs"
                  >
                    <option value="">-- Müşteri Seçiniz --</option>
                    {cariHesaplar.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.unvan} ({c.vergiNoTckn || 'VKN Yok'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Fatura Senaryosu</label>
                  <select
                    value={senaryo}
                    onChange={e => setSenaryo(e.target.value as FaturaSenaryo)}
                    className="pinatype-select text-xs"
                  >
                    <option value="e-Fatura">e-Fatura (Ticari / Temel)</option>
                    <option value="e-Arşiv">e-Arşiv Fatura (Bireysel)</option>
                    <option value="e-İrsaliye">e-İrsaliyeli Fatura</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Son Vade Tarihi</label>
                  <input
                    type="date"
                    required
                    value={vadeTarihi}
                    onChange={e => setVadeTarihi(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              {/* Fatura Kalemleri Alanı */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Fatura Kalemleri</h4>
                  <button
                    type="button"
                    onClick={kalemEkle}
                    className="text-xs font-bold text-[#E0184A] hover:underline flex items-center gap-1"
                  >
                    + Yeni Kalem Ekle
                  </button>
                </div>

                {kalemler.map((kalem, index) => {
                  const mevcutStok = stoklar.find(s => s.id === kalem.stokId);
                  const stokKritik = mevcutStok && mevcutStok.tip === 'urun' && mevcutStok.miktar <= mevcutStok.kritikStokMiktari;

                  return (
                    <div key={index} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                        <div className="md:col-span-4">
                          <label className="block text-[10px] text-slate-400 mb-1">Ürün / Hizmet Kartı</label>
                          <select
                            value={kalem.stokId}
                            onChange={e => kalemStokDegistir(index, e.target.value)}
                            className="pinatype-select text-xs py-1.5"
                          >
                            {stoklar.map(s => (
                              <option key={s.id} value={s.id}>
                                {s.ad} ({paraFormatla(seciliSekme === 'satis' ? s.satisFiyati : s.alisFiyati)})
                              </option>
                            ))}
                          </select>
                          {mevcutStok && (
                            <span className={`text-[10px] font-mono mt-1 flex items-center gap-1 ${stokKritik ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
                              {stokKritik && <AlertTriangle size={11} />}
                              Mevcut Stok: {mevcutStok.tip === 'hizmet' ? 'Sınırsız (Hizmet)' : `${mevcutStok.miktar} ${mevcutStok.birim}`}
                            </span>
                          )}
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-[10px] text-slate-400 mb-1">Miktar</label>
                          <input
                            type="number"
                            min="1"
                            value={kalem.miktar}
                            onChange={e => {
                              const val = parseFloat(e.target.value) || 1;
                              setKalemler(prev => prev.map((item, i) => (i === index ? { ...item, miktar: val } : item)));
                            }}
                            className="pinatype-input text-xs py-1.5 font-mono"
                          />
                        </div>

                        <div className="md:col-span-3">
                          <label className="block text-[10px] text-slate-400 mb-1">Birim Fiyat (TL)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={kalem.birimFiyat}
                            onChange={e => {
                              const val = parseFloat(e.target.value) || 0;
                              setKalemler(prev => prev.map((item, i) => (i === index ? { ...item, birimFiyat: val } : item)));
                            }}
                            className="pinatype-input text-xs py-1.5 font-mono"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-[10px] text-slate-400 mb-1">KDV %</label>
                          <select
                            value={kalem.kdvOrani}
                            onChange={e => {
                              const val = parseInt(e.target.value) || 0;
                              setKalemler(prev => prev.map((item, i) => (i === index ? { ...item, kdvOrani: val } : item)));
                            }}
                            className="pinatype-select text-xs py-1.5 font-mono"
                          >
                            <option value="20">%20</option>
                            <option value="10">%10</option>
                            <option value="1">%1</option>
                            <option value="0">%0 (İstisna)</option>
                          </select>
                        </div>

                        <div className="md:col-span-1 flex justify-center pt-4">
                          {kalemler.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setKalemler(prev => prev.filter((_, i) => i !== index))}
                              className="text-slate-400 hover:text-rose-400 p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Fatura Dip Toplam Özeti */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="w-full sm:w-1/2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Fatura Notları & Şartlar</label>
                  <textarea
                    rows={3}
                    placeholder="Banka IBAN bilgileri ve ödeme şartları..."
                    value={notlar}
                    onChange={e => setNotlar(e.target.value)}
                    className="pinatype-input text-xs resize-none"
                  />
                </div>

                <div className="w-full sm:w-72 space-y-2 text-xs font-semibold">
                  <div className="flex justify-between text-slate-400">
                    <span>Ara Tutar (Matrah):</span>
                    <span className="font-mono text-slate-200">{paraFormatla(araTutar)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Hesaplanan KDV:</span>
                    <span className="font-mono text-slate-200">{paraFormatla(toplamKdv)}</span>
                  </div>
                  <div className="flex justify-between text-white font-extrabold text-base pt-2 border-t border-white/10">
                    <span>GENEL TOPLAM:</span>
                    <span className="font-mono text-[#E0184A]">{paraFormatla(genelToplam)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle size={15} /> Resmi Faturayı Kes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESMİ e-FATURA YAZDIRILABİLİR GÖRÜNÜM MODALI */}
      {seciliFaturaOnizleme && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-3xl p-6 space-y-6 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <Logo size="md" />
                <div>
                  <h3 className="text-lg font-black text-white">{seciliFaturaOnizleme.senaryo.toUpperCase()} - {seciliFaturaOnizleme.faturaNo}</h3>
                  <span className="text-xs text-slate-400 font-mono">Düzenleme Tarihi: {seciliFaturaOnizleme.tarih}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleXmlIndir(seciliFaturaOnizleme)}
                  className="btn-ikincil text-xs py-1.5 px-3"
                  title="GİB UBL-TR XML İndir"
                >
                  <Download size={15} className="text-emerald-400" /> UBL-TR XML
                </button>
                <button
                  onClick={() => handlePdfYazdir(seciliFaturaOnizleme)}
                  className="btn-ikincil text-xs py-1.5 px-3"
                >
                  <Printer size={15} /> Yazdır / PDF
                </button>
                <button onClick={() => setSeciliFaturaOnizleme(null)} className="text-slate-400 hover:text-white">
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Yazdırılabilir Resmi Fatura Alanı */}
            <div id="yazdirilabilir-fatura-alani" className="p-6 rounded-xl bg-white text-slate-900 space-y-6 shadow-2xl">
              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Pinatype Bilişim A.Ş.</h2>
                  <p className="text-xs text-slate-600 mt-1">Kadıköy V.D. | VKN: 9918273645</p>
                  <p className="text-xs text-slate-600">Atatürk Cad. No:42/B Kadıköy / İstanbul</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-3 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-300 block">
                    {seciliFaturaOnizleme.senaryo}
                  </span>
                  <span className="text-sm font-mono font-black text-rose-700 mt-1 block">
                    {seciliFaturaOnizleme.faturaNo}
                  </span>
                  <span className="text-xs text-slate-500 font-mono block">Vade: {seciliFaturaOnizleme.vadeTarihi}</span>
                </div>
              </div>

              {/* Alıcı Cari Bilgileri & Karekod (QR Code) */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200 items-center">
                <div className="sm:col-span-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">ALICI MÜŞTERİ BİLGİLERİ</span>
                  <span className="text-sm font-bold text-slate-900 block">{seciliFaturaOnizleme.cariUnvan}</span>
                  <span className="text-xs text-slate-600 font-mono">VKN/TCKN: {seciliFaturaOnizleme.cariVergiNo || 'Bulunmuyor'}</span>
                </div>

                {/* GİB Uyumlu Karekod (QR Payload Visual) */}
                <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-slate-300 text-center">
                  <QrCode size={42} className="text-slate-800" />
                  <span className="text-[8px] font-mono font-bold text-slate-600 mt-1 uppercase">GİB QR KAREKOD</span>
                </div>
              </div>

              {/* Kalemler Tablosu */}
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300 text-slate-700 uppercase">
                    <th className="py-2">Ürün / Hizmet</th>
                    <th className="py-2 text-center">Miktar</th>
                    <th className="py-2 text-right">Birim Fiyat</th>
                    <th className="py-2 text-center">KDV</th>
                    <th className="py-2 text-right">Toplam</th>
                  </tr>
                </thead>
                <tbody>
                  {seciliFaturaOnizleme.kalemler.map((kalem, i) => (
                    <tr key={i} className="border-b border-slate-200">
                      <td className="py-2.5 font-semibold text-slate-900">{kalem.stokAdi}</td>
                      <td className="py-2.5 text-center font-mono">{kalem.miktar} {kalem.birim}</td>
                      <td className="py-2.5 text-right font-mono">{paraFormatla(kalem.birimFiyat)}</td>
                      <td className="py-2.5 text-center font-mono">%{kalem.kdvOrani}</td>
                      <td className="py-2.5 text-right font-mono font-bold">{paraFormatla(kalem.genelToplam)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Dip Tutar Toplamı */}
              <div className="flex justify-end pt-2">
                <div className="w-64 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Ara Tutar:</span>
                    <span className="font-mono">{paraFormatla(seciliFaturaOnizleme.araTutar)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Toplam KDV:</span>
                    <span className="font-mono">{paraFormatla(seciliFaturaOnizleme.toplamKdv)}</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-2 border-t border-slate-300">
                    <span>GENEL TOPLAM:</span>
                    <span className="font-mono text-rose-700">{paraFormatla(seciliFaturaOnizleme.genelToplam)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

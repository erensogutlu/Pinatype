import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  FileSpreadsheet,
  Trash2,
  Edit3,
  FileText,
  X,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  CheckSquare,
  Square,
  ShieldCheck,
  AlertCircle,
  UploadCloud
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { CariHesap, CariTipi } from '../../../types/muhasebe';
import { vknVeyaTcknGeçerliMi, telefonFormatla } from '../../../utils/dogrulama';
import { ExcelImportModal } from '../ortak/ExcelImportModal';

export const CariModulu: React.FC = () => {
  const { cariHesaplar, faturalar, kasaIslemleri, cariEkle, cariDuzenle, cariSil, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [seciliFiltreTip, setSeciliFiltreTip] = useState<CariTipi | 'hepsi'>('hepsi');
  const [aramaMetni, setAramaMetni] = useState('');
  const [modalAcik, setModalAcik] = useState(false);
  const [excelImportAcik, setExcelImportAcik] = useState(false);
  const [duzenlenecekCari, setDuzenlenecekCari] = useState<CariHesap | null>(null);
  const [seciliEkstreCari, setSeciliEkstreCari] = useState<CariHesap | null>(null);

  // Toplu Seçim (Bulk Action Checkboxes) State
  const [seciliCariIdleri, setSeciliCariIdleri] = useState<string[]>([]);

  // Sayfalama & Sıralama State
  const [siralaAlani, setSiralaAlani] = useState<'unvan' | 'alacakBakiye' | 'borcBakiye'>('unvan');
  const [siralaYon, setSiralaYon] = useState<'asc' | 'desc'>('asc');
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Yeni Cari Form State
  const [unvan, setUnvan] = useState('');
  const [tip, setTip] = useState<CariTipi>('musteri');
  const [vergiDairesi, setVergiDairesi] = useState('');
  const [vergiNoTckn, setVergiNoTckn] = useState('');
  const [telefon, setTelefon] = useState('');
  const [eposta, setEposta] = useState('');
  const [adres, setAdres] = useState('');
  const [alacakBakiye, setAlacakBakiye] = useState<number | ''>('');

  // VKN / TCKN Doğrulama Kontrolü
  const vknKontrol = vknVeyaTcknGeçerliMi(vergiNoTckn);

  const handlesubmitCari = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unvan.trim()) return;

    cariEkle({
      unvan,
      tip,
      vergiDairesi,
      vergiNoTckn,
      telefon,
      eposta,
      adres,
      alacakBakiye: Number(alacakBakiye) || 0,
      borcBakiye: 0,
      durum: 'aktif',
      olusturmaTarihi: new Date().toISOString().split('T')[0]
    });

    toastEkle(`${unvan} cari hesabı başarıyla kaydedildi.`, 'success');
    setModalAcik(false);
    setUnvan('');
    setVergiNoTckn('');
    setTelefon('');
    setEposta('');
    setAdres('');
    setAlacakBakiye('');
  };

  const handleCariSil = (id: string, cariUnvan: string) => {
    if (confirm(`${cariUnvan} cari hesabını silmek istediğinize emin misiniz?`)) {
      cariSil(id);
      toastEkle(`${cariUnvan} hesabı silindi.`, 'info');
    }
  };

  const handleExcelAktar = () => {
    const aktarilacak = filtrelenmisCariler.map(c => ({
      'Cari Unvanı': c.unvan,
      'Tür': c.tip === 'musteri' ? 'Alıcı' : c.tip === 'tedarikci' ? 'Satıcı' : 'Hem Alıcı Hem Satıcı',
      'Vergi Dairesi': c.vergiDairesi,
      'VKN/TCKN': c.vergiNoTckn,
      'Telefon': c.telefon,
      'E-Posta': c.eposta,
      'Alacak Bakiye': c.alacakBakiye,
      'Borç Bakiye': c.borcBakiye
    }));
    excelIndir(aktarilacak, 'Pinatype_Cari_Hesap_Listesi');
    toastEkle('Cari hesap listesi Excel dosyası olarak indirildi.', 'success');
  };

  // Toplu Seçim Yardımcıları
  const tumunuSecToggle = () => {
    if (seciliCariIdleri.length === mevcutSayfaCariler.length) {
      setSeciliCariIdleri([]);
    } else {
      setSeciliCariIdleri(mevcutSayfaCariler.map(c => c.id));
    }
  };

  const tekSecToggle = (id: string) => {
    setSeciliCariIdleri(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleTopluExcel = () => {
    const secilenler = cariHesaplar.filter(c => seciliCariIdleri.includes(c.id));
    const aktarilacak = secilenler.map(c => ({
      'Cari Unvanı': c.unvan,
      'VKN/TCKN': c.vergiNoTckn,
      'Telefon': c.telefon,
      'Alacak Bakiye': c.alacakBakiye,
      'Borç Bakiye': c.borcBakiye
    }));
    excelIndir(aktarilacak, `Secilen_Cariler_${Date.now()}`);
    toastEkle(`${secilenler.length} adet seçili cari Excel'e aktarıldı.`, 'success');
  };

  const handleTopluCariEkle = (yeniCariler: (Partial<CariHesap> & { unvan: string })[]) => {
    yeniCariler.forEach(c => cariEkle(c));
  };

  const filtrelenmisCariler = cariHesaplar
    .filter(c => {
      const tipUygun = seciliFiltreTip === 'hepsi' || c.tip === seciliFiltreTip || c.tip === 'hepsi';
      const aramaUygun =
        c.unvan.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        c.vergiNoTckn.includes(aramaMetni) ||
        c.eposta.toLowerCase().includes(aramaMetni.toLowerCase());
      return tipUygun && aramaUygun;
    })
    .sort((a, b) => {
      if (siralaAlani === 'unvan') {
        return siralaYon === 'asc' ? a.unvan.localeCompare(b.unvan) : b.unvan.localeCompare(a.unvan);
      }
      if (siralaAlani === 'alacakBakiye') {
        return siralaYon === 'asc' ? a.alacakBakiye - b.alacakBakiye : b.alacakBakiye - a.alacakBakiye;
      }
      if (siralaAlani === 'borcBakiye') {
        return siralaYon === 'asc' ? a.borcBakiye - b.borcBakiye : b.borcBakiye - a.borcBakiye;
      }
      return 0;
    });

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisCariler.length / satirSayisi));
  const mevcutSayfaCariler = filtrelenmisCariler.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const handleSirala = (alan: 'unvan' | 'alacakBakiye' | 'borcBakiye') => {
    if (siralaAlani === alan) {
      setSiralaYon(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSiralaAlani(alan);
      setSiralaYon('asc');
    }
  };

  // Yürüyen Bakiyeli Cari Ekstre Hareketleri
  const cariEkstreHareketleriGetir = (cariId: string) => {
    const cariFaturalar = faturalar.filter(f => f.cariId === cariId);
    const cariKasaIslemleri = kasaIslemleri.filter(k => k.cariId === cariId);

    const hamHareketler: {
      id: string;
      tarih: string;
      evrakNo: string;
      aciklama: string;
      borc: number;
      alacak: number;
      islemTipi: string;
    }[] = [];

    cariFaturalar.forEach(f => {
      hamHareketler.push({
        id: f.id,
        tarih: f.tarih,
        evrakNo: f.faturaNo,
        aciklama: `${f.faturaNo} Nolu ${f.faturaTipi === 'satis' ? 'Satış Faturası' : 'Alış Faturası'}`,
        borc: f.faturaTipi === 'satis' ? f.genelToplam : 0,
        alacak: f.faturaTipi === 'alis' ? f.genelToplam : 0,
        islemTipi: f.faturaTipi === 'satis' ? 'Satış Faturası' : 'Alış Faturası'
      });
    });

    cariKasaIslemleri.forEach(k => {
      hamHareketler.push({
        id: k.id,
        tarih: k.tarih,
        evrakNo: k.evrakNo || 'KASA',
        aciklama: `Kasa/Banka: ${k.aciklama}`,
        borc: k.islemTipi === 'gider' ? k.tutar : 0,
        alacak: k.islemTipi === 'gelir' ? k.tutar : 0,
        islemTipi: k.islemTipi === 'gelir' ? 'Tahsilat' : 'Ödeme'
      });
    });

    const sirali = hamHareketler.sort((a, b) => new Date(a.tarih).getTime() - new Date(b.tarih).getTime());
    let calisanBakiye = 0;
    return sirali.map(h => {
      calisanBakiye += (h.borc - h.alacak);
      return {
        ...h,
        bakiye: calisanBakiye
      };
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık ve Butonlar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Users className="text-[#C71140]" />
            Cari Hesap Yönetimi (Alıcı & Satıcı Kartları)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Müşterilerinizi ve tedarikçilerinizi tanımlayın, borç-alacak ekstresini anlık takip edin.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button onClick={() => setExcelImportAcik(true)} className="btn-ikincil text-xs">
            <UploadCloud size={16} className="text-blue-400" />
            Excel'den İçe Aktar
          </button>

          <button onClick={handleExcelAktar} className="btn-ikincil text-xs">
            <FileSpreadsheet size={16} className="text-emerald-400" />
            Excel'e Aktar
          </button>

          <button onClick={() => setModalAcik(true)} className="btn-pinatype text-xs">
            <UserPlus size={16} />
            Yeni Cari Hesap Ekle
          </button>
        </div>
      </div>

      {/* Arama & Filtreleme Barı */}
      <div className="pinatype-kart p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
          <input
            type="text"
            value={aramaMetni}
            onChange={e => { setAramaMetni(e.target.value); setSayfa(1); }}
            placeholder="Cari Unvanı, VKN/TCKN veya e-posta ile ara..."
            className="pinatype-input pinatype-input-icon"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => { setSeciliFiltreTip('hepsi'); setSayfa(1); setSeciliCariIdleri([]); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              seciliFiltreTip === 'hepsi'
                ? 'bg-[#C71140] text-white shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Tüm Cariler ({cariHesaplar.length})
          </button>
          <button
            onClick={() => { setSeciliFiltreTip('musteri'); setSayfa(1); setSeciliCariIdleri([]); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              seciliFiltreTip === 'musteri'
                ? 'bg-[#C71140] text-white shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Alıcılar / Müşteriler
          </button>
          <button
            onClick={() => { setSeciliFiltreTip('tedarikci'); setSayfa(1); setSeciliCariIdleri([]); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              seciliFiltreTip === 'tedarikci'
                ? 'bg-[#C71140] text-white shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Satıcılar / Tedarikçiler
          </button>
        </div>
      </div>

      {/* YÜZEN TOPLU İŞLEM BARI (Bulk Actions Bar) */}
      {seciliCariIdleri.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#C71140] text-white flex items-center justify-between gap-4 animate-scaleUp shadow-xl">
          <span className="text-xs font-bold flex items-center gap-2">
            <CheckSquare size={16} />
            {seciliCariIdleri.length} adet cari seçildi.
          </span>
          <div className="flex items-center gap-3">
            <button onClick={handleTopluExcel} className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-all flex items-center gap-1">
              <FileSpreadsheet size={14} /> Seçilenleri Excel'e Aktar
            </button>
            <button onClick={() => setSeciliCariIdleri([])} className="text-white/80 hover:text-white text-xs font-semibold">
              Vazgeç
            </button>
          </div>
        </div>
      )}

      {/* Cari Kartlar / Tablo Listesi */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th className="w-10 text-center">
                  <button onClick={tumunuSecToggle} className="text-slate-400 hover:text-white">
                    {seciliCariIdleri.length === mevcutSayfaCariler.length && mevcutSayfaCariler.length > 0 ? (
                      <CheckSquare size={16} className="text-[#C71140]" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>
                <th onClick={() => handleSirala('unvan')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">
                    Cari Unvanı / Adres <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th>Cari Türü</th>
                <th>Vergi Dairesi / VKN</th>
                <th>İletişim</th>
                <th onClick={() => handleSirala('alacakBakiye')} className="text-right cursor-pointer select-none">
                  <div className="flex items-center justify-end gap-1">
                    Alacak Bakiye <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th onClick={() => handleSirala('borcBakiye')} className="text-right cursor-pointer select-none">
                  <div className="flex items-center justify-end gap-1">
                    Borç Bakiye <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaCariler.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400 text-sm">
                    Arama kriterlerinize uygun cari hesap bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaCariler.map(cari => {
                  const secili = seciliCariIdleri.includes(cari.id);

                  return (
                    <tr key={cari.id} className={secili ? 'bg-white/[0.04]' : ''}>
                      <td className="text-center whitespace-nowrap">
                        <button onClick={() => tekSecToggle(cari.id)} className="text-slate-400 hover:text-white">
                          {secili ? <CheckSquare size={16} className="text-[#C71140]" /> : <Square size={16} />}
                        </button>
                      </td>
                      <td>
                        <span className="font-bold text-slate-100 block">{cari.unvan}</span>
                        <span className="text-[11px] text-slate-400 font-mono block mt-0.5 max-w-xs truncate">{cari.adres}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        {cari.tip === 'musteri' && <span className="rozet rozet-mavi">Alıcı (Müşteri)</span>}
                        {cari.tip === 'tedarikci' && <span className="rozet rozet-sari">Satıcı (Tedarikçi)</span>}
                        {cari.tip === 'hepsi' && <span className="rozet rozet-yesil">Hem Alıcı Hem Satıcı</span>}
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="font-semibold text-slate-200 block">{cari.vergiDairesi || '-'}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{cari.vergiNoTckn || '-'}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="text-xs text-slate-300">{cari.telefon || '-'}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{cari.eposta || '-'}</div>
                      </td>
                      <td className="text-right font-extrabold text-blue-400 whitespace-nowrap">
                        {paraFormatla(cari.alacakBakiye)}
                      </td>
                      <td className="text-right font-extrabold text-rose-400 whitespace-nowrap">
                        {paraFormatla(cari.borcBakiye)}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSeciliEkstreCari(cari)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 transition-all flex items-center gap-1"
                          >
                            <FileText size={14} /> Ekstre
                          </button>
                          <button
                            onClick={() => setDuzenlenecekCari(cari)}
                            className="p-1 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                            title="Cari Hesabı Düzenle"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleCariSil(cari.id, cari.unvan)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                            title="Cari Hesabı Sil"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Tablo Altı Dinamik Sayfalama Barı (Pagination) */}
        {toplamSayfa > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400 select-none">
            <span>
              Toplam {filtrelenmisCariler.length} kayıttan {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisCariler.length)} arası gösteriliyor.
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

      {/* YENİ CARİ EKLEME MODALI (VKN/TCKN Algoritma Doğrulamalı) */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-xl p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus size={18} className="text-[#E0184A]" />
                Yeni Cari Hesap Tanımla
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlesubmitCari} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Cari Unvan / Firma Adı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: ABC Ticaret A.Ş."
                  value={unvan}
                  onChange={e => setUnvan(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Cari Tipi *</label>
                  <select
                    value={tip}
                    onChange={e => setTip(e.target.value as CariTipi)}
                    className="pinatype-select"
                  >
                    <option value="musteri">Alıcı (Müşteri)</option>
                    <option value="tedarikci">Satıcı (Tedarikçi)</option>
                    <option value="hepsi">Hem Alıcı Hem Satıcı</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-300">Vergi No / TCKN</label>
                    {vergiNoTckn.length > 0 && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 ${
                        vknKontrol.gecerli ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {vknKontrol.gecerli ? <ShieldCheck size={11} /> : <AlertCircle size={11} />}
                        {vknKontrol.gecerli ? `Geçerli ${vknKontrol.tip}` : 'Geçersiz VKN/TCKN'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    maxLength={11}
                    placeholder="10 VKN veya 11 TCKN"
                    value={vergiNoTckn}
                    onChange={e => setVergiNoTckn(e.target.value.replace(/\D/g, ''))}
                    className={`pinatype-input font-mono ${
                      vergiNoTckn.length > 0 ? (vknKontrol.gecerli ? 'border-emerald-500/50' : 'border-rose-500/50') : ''
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Vergi Dairesi</label>
                  <input
                    type="text"
                    placeholder="Örn: Kadıköy V.D."
                    value={vergiDairesi}
                    onChange={e => setVergiDairesi(e.target.value)}
                    className="pinatype-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Telefon</label>
                  <input
                    type="text"
                    placeholder="+90 (5XX) XXX XX XX"
                    value={telefon}
                    onChange={e => setTelefon(telefonFormatla(e.target.value))}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">E-Posta Adresi</label>
                <input
                  type="email"
                  placeholder="bilgi@firma.com"
                  value={eposta}
                  onChange={e => setEposta(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Açık Adres</label>
                <textarea
                  rows={2}
                  placeholder="Fatura ve teslimat adresi..."
                  value={adres}
                  onChange={e => setAdres(e.target.value)}
                  className="pinatype-input resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setModalAcik(false)}
                  className="btn-ikincil text-xs"
                >
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle size={15} /> Hesabı Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CARİ HESAP EKSTRESİ MODALI (Yürüyen Bakiyeli) */}
      {seciliEkstreCari && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-3xl p-6 space-y-5 animate-scaleUp max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText size={18} className="text-[#E0184A]" />
                  Cari Hesap Ekstresi
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{seciliEkstreCari.unvan}</p>
              </div>
              <button
                onClick={() => setSeciliEkstreCari(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Hareket Tablosu */}
            <div className="overflow-x-auto">
              <table className="pinatype-tablo">
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>Evrak No</th>
                    <th>İşlem Türü</th>
                    <th className="text-right">Borç (TL)</th>
                    <th className="text-right">Alacak (TL)</th>
                    <th className="text-right">Yürüyen Bakiye</th>
                  </tr>
                </thead>
                <tbody>
                  {cariEkstreHareketleriGetir(seciliEkstreCari.id).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-6 text-slate-400 text-xs">
                        Bu cariye ait henüz işlem kaydı bulunmuyor.
                      </td>
                    </tr>
                  ) : (
                    cariEkstreHareketleriGetir(seciliEkstreCari.id).map(h => (
                      <tr key={h.id}>
                        <td className="text-slate-400 font-mono text-xs whitespace-nowrap">{h.tarih}</td>
                        <td className="font-mono font-bold text-[#E0184A] whitespace-nowrap">{h.evrakNo}</td>
                        <td className="font-semibold text-slate-200 whitespace-nowrap">{h.islemTipi}</td>
                        <td className="text-right font-extrabold text-blue-400 whitespace-nowrap">
                          {h.borc > 0 ? paraFormatla(h.borc) : '-'}
                        </td>
                        <td className="text-right font-extrabold text-emerald-400 whitespace-nowrap">
                          {h.alacak > 0 ? paraFormatla(h.alacak) : '-'}
                        </td>
                        <td className={`text-right font-black whitespace-nowrap ${h.bakiye >= 0 ? 'text-blue-400' : 'text-rose-400'}`}>
                          {paraFormatla(h.bakiye)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-3 border-t border-white/10">
              <button onClick={() => setSeciliEkstreCari(null)} className="btn-pinatype text-xs">
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CARİ HESAP DÜZENLEME MODALI */}
      {duzenlenecekCari && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart p-6 w-full max-w-lg space-y-4 shadow-2xl border border-white/20">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit3 className="text-amber-400" size={18} /> Cari Hesabı Düzenle
              </h3>
              <button onClick={() => setDuzenlenecekCari(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                cariDuzenle(duzenlenecekCari);
                toastEkle(`${duzenlenecekCari.unvan} Cari Hesabı Başarıyla Güncellendi!`, 'success');
                setDuzenlenecekCari(null);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="text-slate-400 font-bold block mb-1">Cari Unvanı *</label>
                <input
                  type="text"
                  value={duzenlenecekCari.unvan}
                  onChange={e => setDuzenlenecekCari({ ...duzenlenecekCari, unvan: e.target.value })}
                  className="pinatype-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Cari Türü</label>
                  <select
                    value={duzenlenecekCari.tip}
                    onChange={e => setDuzenlenecekCari({ ...duzenlenecekCari, tip: e.target.value as any })}
                    className="pinatype-select"
                  >
                    <option value="musteri">Alıcı (Müşteri)</option>
                    <option value="tedarikci">Satıcı (Tedarikçi)</option>
                    <option value="hepsi">Hem Alıcı Hem Satıcı</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">VKN / TCKN</label>
                  <input
                    type="text"
                    value={duzenlenecekCari.vergiNoTckn || ''}
                    onChange={e => setDuzenlenecekCari({ ...duzenlenecekCari, vergiNoTckn: e.target.value })}
                    className="pinatype-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Telefon</label>
                  <input
                    type="text"
                    value={duzenlenecekCari.telefon || ''}
                    onChange={e => setDuzenlenecekCari({ ...duzenlenecekCari, telefon: e.target.value })}
                    className="pinatype-input"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">E-Posta</label>
                  <input
                    type="email"
                    value={duzenlenecekCari.eposta || ''}
                    onChange={e => setDuzenlenecekCari({ ...duzenlenecekCari, eposta: e.target.value })}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Adres</label>
                <textarea
                  value={duzenlenecekCari.adres || ''}
                  onChange={e => setDuzenlenecekCari({ ...duzenlenecekCari, adres: e.target.value })}
                  className="pinatype-input h-16"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button type="button" onClick={() => setDuzenlenecekCari(null)} className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold">
                  Vazgeç
                </button>
                <button type="submit" className="btn-pinatype">
                  <CheckCircle size={15} /> Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel İçe Aktarma Sihirbazı Modalı */}
      <ExcelImportModal
        tip="cari"
        acik={excelImportAcik}
        onKapat={() => setExcelImportAcik(false)}
        onBasarili={handleTopluCariEkle}
      />
    </div>
  );
};

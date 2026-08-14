import React, { useState } from 'react';
import {
  CreditCard,
  PlusCircle,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertTriangle,
  X,
  FileSpreadsheet,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Trash2
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { CekTur, CekDurum } from '../../../types/muhasebe';

export const CekModulu: React.FC = () => {
  const { cekler, cekEkle, cekSil, cekDurumGuncelle, cariHesaplar, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [aktifTur, setAktifTur] = useState<'hepsi' | CekTur>('hepsi');
  const [aramaMetni, setAramaMetni] = useState('');
  const [modalAcik, setModalAcik] = useState(false);

  // Sayfalama State
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Form State
  const [cekNo, setCekNo] = useState('');
  const [tur, setTur] = useState<CekTur>('alinan');
  const [kesideci, setKesideci] = useState('');
  const [alacakliUnvan, setAlacakliUnvan] = useState('Pinatype Bilişim A.Ş.');
  const [bankaAdi, setBankaAdi] = useState('');
  const [tutar, setTutar] = useState('');
  const [vadeTarihi, setVadeTarihi] = useState('');
  const [cariId, setCariId] = useState('');
  const [aciklama, setAciklama] = useState('');

  const filtrelenmisCekler = cekler.filter(cek => {
    const turUyumlu = aktifTur === 'hepsi' || cek.tur === aktifTur;
    const aramaUyumlu =
      cek.cekNo.toLowerCase().includes(aramaMetni.toLowerCase()) ||
      cek.kesideci.toLowerCase().includes(aramaMetni.toLowerCase()) ||
      cek.bankaAdi.toLowerCase().includes(aramaMetni.toLowerCase());
    return turUyumlu && aramaUyumlu;
  });

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisCekler.length / satirSayisi));
  const mevcutSayfaCekler = filtrelenmisCekler.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const toplamAlinanCek = cekler.filter(c => c.tur === 'alinan').reduce((acc, c) => acc + c.tutar, 0);
  const toplamVerilenCek = cekler.filter(c => c.tur === 'verilen').reduce((acc, c) => acc + c.tutar, 0);
  const bankdakiCekler = cekler.filter(c => c.durum === 'bankada').reduce((acc, c) => acc + c.tutar, 0);
  const tahsilEdilenCekler = cekler.filter(c => c.durum === 'tahsil_edildi').reduce((acc, c) => acc + c.tutar, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cekNo || !kesideci || !bankaAdi || !tutar || !vadeTarihi) return;

    cekEkle({
      cekNo,
      tur,
      kesideci,
      alacakliUnvan,
      bankaAdi,
      tutar: parseFloat(tutar),
      vadeTarihi,
      durum: 'portfoyde',
      cariId: cariId || undefined,
      aciklama
    });

    toastEkle(`${cekNo} nolu çek portföye başarıyla eklendi.`, 'success');
    setModalAcik(false);
    setCekNo('');
    setKesideci('');
    setBankaAdi('');
    setTutar('');
    setVadeTarihi('');
    setAciklama('');
  };

  const handleDurumGuncelle = (id: string, cekNo: string, yeniDurum: CekDurum) => {
    cekDurumGuncelle(id, yeniDurum);
    toastEkle(
      yeniDurum === 'tahsil_edildi'
        ? `${cekNo} nolu çek tahsil edildi ve banka hesabına aktarıldı.`
        : `${cekNo} durumu ${yeniDurum.toUpperCase()} olarak güncellendi.`,
      'info'
    );
  };

  const handleExcelAktar = () => {
    const aktarilacak = filtrelenmisCekler.map(c => ({
      'Çek No': c.cekNo,
      'Tür': c.tur === 'alinan' ? 'Alınan Çek (Müşteri)' : 'Verilen Çek (Firma)',
      'Keşideci / Borçlu': c.kesideci,
      'Alacaklı': c.alacakliUnvan,
      'Banka / Şube': c.bankaAdi,
      'Tutar (TL)': c.tutar,
      'Vade Tarihi': c.vadeTarihi,
      'Durum': c.durum.toUpperCase()
    }));
    excelIndir(aktarilacak, 'Cek_ve_Senetler_Listesi');
    toastEkle('Çek listesi Excel dosyası olarak indirildi.', 'success');
  };

  const durumRozetGetir = (durum: CekDurum) => {
    switch (durum) {
      case 'portfoyde':
        return <span className="rozet rozet-mavi">Portföyde</span>;
      case 'bankada':
        return <span className="rozet rozet-sari">Bankada Takasta</span>;
      case 'tahsil_edildi':
        return <span className="rozet rozet-yesil">Tahsil Edildi</span>;
      case 'ciro_edildi':
        return <span className="rozet rozet-sari">Ciro Edildi</span>;
      case 'karsiliksiz':
        return <span className="rozet rozet-kirmizi">Karşılıksız</span>;
      default:
        return null;
    }
  };

  // Vade Yaklaşma Hesaplaması (7 Gün İçi)
  const vadeYaklastiMi = (vadeTarihiStr: string) => {
    const vade = new Date(vadeTarihiStr).getTime();
    const bugun = new Date().getTime();
    const farkGun = (vade - bugun) / (1000 * 3600 * 24);
    return farkGun >= 0 && farkGun <= 7;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık & Butonlar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CreditCard className="text-[#C71140]" />
            Çek ve Senet Takip Portföyü
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Alınan müşteri çekleri, verilen firma çekleri ve vade durum takibi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExcelAktar}
            className="btn-ikincil text-xs py-2.5 px-4"
          >
            <FileSpreadsheet size={16} className="text-emerald-400" />
            Excel'e Aktar
          </button>
          <button
            onClick={() => setModalAcik(true)}
            className="btn-pinatype text-xs py-2.5 px-4"
          >
            <PlusCircle size={16} />
            Yeni Çek / Senet Girişi
          </button>
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="pinatype-kart p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Alınan Müşteri Çekleri
            </span>
            <span className="text-xl font-black text-emerald-400 block">
              {paraFormatla(toplamAlinanCek)}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ArrowDownRight size={24} />
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Verilen Firma Çekleri
            </span>
            <span className="text-xl font-black text-rose-400 block">
              {paraFormatla(toplamVerilenCek)}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <ArrowUpRight size={24} />
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Bankada Takasta
            </span>
            <span className="text-xl font-black text-amber-400 block">
              {paraFormatla(bankdakiCekler)}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Building2 size={24} />
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tahsil Edilen Toplam
            </span>
            <span className="text-xl font-black text-blue-400 block">
              {paraFormatla(tahsilEdilenCekler)}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {/* Filtre ve Arama Alanı */}
      <div className="pinatype-kart p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Tür Sekmeleri */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10 w-full md:w-auto">
          <button
            onClick={() => { setAktifTur('hepsi'); setSayfa(1); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              aktifTur === 'hepsi' ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tüm Çekler ({cekler.length})
          </button>
          <button
            onClick={() => { setAktifTur('alinan'); setSayfa(1); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              aktifTur === 'alinan' ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Alınan Çekler ({cekler.filter(c => c.tur === 'alinan').length})
          </button>
          <button
            onClick={() => { setAktifTur('verilen'); setSayfa(1); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              aktifTur === 'verilen' ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Verilen Çekler ({cekler.filter(c => c.tur === 'verilen').length})
          </button>
        </div>

        {/* Arama Kutusu */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
          <input
            type="text"
            value={aramaMetni}
            onChange={e => { setAramaMetni(e.target.value); setSayfa(1); }}
            placeholder="Çek no, banka veya borçlu ara..."
            className="pinatype-input pinatype-input-icon text-xs"
          />
        </div>
      </div>

      {/* Tablo */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Çek No</th>
                <th>Keşideci / Borçlu</th>
                <th>Banka / Şube</th>
                <th>Vade Tarihi</th>
                <th>Durum</th>
                <th className="text-right">Tutar</th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaCekler.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400 text-sm">
                    Kayıtlı çek bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaCekler.map(c => {
                  const azKaldi = c.durum !== 'tahsil_edildi' && vadeYaklastiMi(c.vadeTarihi);

                  return (
                    <tr key={c.id}>
                      <td className="font-mono font-bold text-[#E0184A] whitespace-nowrap">{c.cekNo}</td>
                      <td>
                        <span className="font-bold text-slate-100 block">{c.kesideci}</span>
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">{c.tur === 'alinan' ? 'Müşteri Çeki' : 'Firma Çekimiz'}</span>
                      </td>
                      <td className="text-slate-300 font-semibold whitespace-nowrap">{c.bankaAdi}</td>
                      <td className="whitespace-nowrap">
                        <span className="font-mono text-xs text-slate-200 block whitespace-nowrap">{c.vadeTarihi}</span>
                        {azKaldi && (
                          <span className="text-[9px] font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/40 inline-flex items-center gap-1 mt-0.5 animate-pulse whitespace-nowrap">
                            <Clock size={10} /> Vadesi Yaklaştı
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">{durumRozetGetir(c.durum)}</td>
                      <td className="text-right font-extrabold text-white text-base whitespace-nowrap">
                        {paraFormatla(c.tutar)}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              cekSil(c.id);
                              toastEkle(`${c.cekNo} Numaralı Çek/Senet Kaydı Silindi!`, 'success');
                            }}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                            title="Çek/Senet Sil"
                          >
                            <Trash2 size={15} />
                          </button>
                          {c.durum !== 'tahsil_edildi' && (
                            <button
                              onClick={() => handleDurumGuncelle(c.id, c.cekNo, 'tahsil_edildi')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md"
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
              Toplam {filtrelenmisCekler.length} çekten {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisCekler.length)} arası gösteriliyor.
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

      {/* Yeni Çek Oluşturma Modalı */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CreditCard size={20} className="text-[#C71140]" />
                Yeni Çek / Senet Kaydı
              </h2>
              <button onClick={() => setModalAcik(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTur('alinan')}
                  className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                    tur === 'alinan'
                      ? 'bg-[#C71140] text-white border-[#C71140]'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  Alınan Müşteri Çeki
                </button>
                <button
                  type="button"
                  onClick={() => setTur('verilen')}
                  className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                    tur === 'verilen'
                      ? 'bg-[#C71140] text-white border-[#C71140]'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  Verilen Firma Çekimiz
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Çek / Senet No *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: CK-2026-001"
                    value={cekNo}
                    onChange={e => setCekNo(e.target.value)}
                    className="pinatype-input font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Banka / Şube *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Garanti BBVA Kadıköy"
                    value={bankaAdi}
                    onChange={e => setBankaAdi(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Keşideci (Borçlu) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Firma / Şahıs adı"
                    value={kesideci}
                    onChange={e => setKesideci(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Vade Tarihi *</label>
                  <input
                    type="date"
                    required
                    value={vadeTarihi}
                    onChange={e => setVadeTarihi(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Çek Tutarı (TL) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={tutar}
                  onChange={e => setTutar(e.target.value)}
                  className="pinatype-input text-xs font-mono font-bold text-emerald-400"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle2 size={15} /> Çeki Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

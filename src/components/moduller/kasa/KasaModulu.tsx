import React, { useState } from 'react';
import {
  Wallet,
  Building2,
  PlusCircle,
  ArrowDownRight,
  ArrowUpRight,
  Search,
  X,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { IslemTipi } from '../../../types/muhasebe';

export const KasaModulu: React.FC = () => {
  const { kasaBankaHesaplari, kasaIslemleri, cariHesaplar, kasaIslemiEkle, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [modalAcik, setModalAcik] = useState(false);
  const [aramaMetni, setAramaMetni] = useState('');
  const [filtreTipi, setFiltreTipi] = useState<IslemTipi | 'hepsi'>('hepsi');

  // Sayfalama State
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Form State
  const [hesapId, setHesapId] = useState(kasaBankaHesaplari[0]?.id || '');
  const [hedefHesapId, setHedefHesapId] = useState(kasaBankaHesaplari[1]?.id || '');
  const [islemTipi, setIslemTipi] = useState<IslemTipi>('gelir');
  const [kategori, setKategori] = useState('Satış Tahsilatı');
  const [tutar, setTutar] = useState<number | ''>('');
  const [aciklama, setAciklama] = useState('');
  const [cariId, setCariId] = useState('');
  const [evrakNo, setEvrakNo] = useState('');

  const toplamLikidite = kasaBankaHesaplari.reduce((acc, h) => acc + h.bakiye, 0);

  const filtrelenmisIslemler = kasaIslemleri.filter(islem => {
    const tipUygun = filtreTipi === 'hepsi' || islem.islemTipi === filtreTipi;
    const aramaUygun =
      islem.aciklama.toLowerCase().includes(aramaMetni.toLowerCase()) ||
      islem.kategori.toLowerCase().includes(aramaMetni.toLowerCase()) ||
      (islem.cariUnvan && islem.cariUnvan.toLowerCase().includes(aramaMetni.toLowerCase()));
    return tipUygun && aramaUygun;
  });

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisIslemler.length / satirSayisi));
  const mevcutSayfaIslemler = filtrelenmisIslemler.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const handleSubmitIslem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hesapId || !tutar || Number(tutar) <= 0) return;

    if (islemTipi === 'virman' && hesapId === hedefHesapId) {
      toastEkle('Virman işleminde kaynak ve hedef hesap aynı olamaz!', 'error');
      return;
    }

    kasaIslemiEkle({
      hesapId,
      hedefHesapId: islemTipi === 'virman' ? hedefHesapId : undefined,
      islemTipi,
      kategori,
      tutar: Number(tutar),
      aciklama,
      cariId: cariId || undefined,
      evrakNo: evrakNo || undefined
    });

    toastEkle(
      islemTipi === 'virman'
        ? `Hesaplar arası ${paraFormatla(Number(tutar))} virman transferi yapıldı.`
        : `${islemTipi === 'gelir' ? 'Gelir' : 'Gider'} kaydı eklendi.`,
      'success'
    );

    setModalAcik(false);
    setTutar('');
    setAciklama('');
    setEvrakNo('');
  };

  const handleExcelAktar = () => {
    const aktarilacak = filtrelenmisIslemler.map(i => ({
      'Tarih': i.tarih,
      'Hesap': i.hesapAdi,
      'İşlem Türü': i.islemTipi === 'gelir' ? 'Tahsilat (Gelir)' : i.islemTipi === 'gider' ? 'Tediye (Gider)' : 'Virman',
      'Kategori': i.kategori,
      'Açıklama': i.aciklama,
      'Cari Hesap': i.cariUnvan || '-',
      'Evrak No': i.evrakNo || '-',
      'Tutar (TL)': i.tutar
    }));
    excelIndir(aktarilacak, `Kasa_Banka_Islemleri_${Date.now()}`);
    toastEkle(`${filtrelenmisIslemler.length} adet finansal işlem Excel'e aktarıldı.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Başlık ve Aksiyonlar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Wallet className="text-[#E0184A]" />
            Kasa ve Banka Takibi (Gelir / Gider İşlemleri)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Şirketinizin nakit kasalarını, banka vadesiz hesaplarını ve POS girişlerini yönetin, virman ve tediye hareketlerini kaydedin.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExcelAktar}
            className="btn-ikincil text-xs flex items-center gap-1.5"
          >
            <FileSpreadsheet size={15} className="text-emerald-400" />
            Excel'e Aktar
          </button>

          <button
            onClick={() => setModalAcik(true)}
            className="btn-pinatype text-xs flex items-center gap-1.5"
          >
            <PlusCircle size={16} />
            Yeni Finansal İşlem Ekle
          </button>
        </div>
      </div>

      {/* Hesap Kartları Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kasaBankaHesaplari.map(hesap => (
          <div key={hesap.id} className="pinatype-kart pinatype-kart-hover p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {hesap.tur === 'nakit_kasa' ? 'Nakit Kasa' : hesap.tur === 'pos_hesabi' ? 'POS Hesabı' : 'Banka Hesabı'}
              </span>
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#E0184A]">
                {hesap.tur === 'nakit_kasa' ? <Wallet size={16} /> : <Building2 size={16} />}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white truncate">{hesap.hesapAdi}</h3>
              {hesap.iban && <p className="text-[10px] text-slate-400 font-mono mt-0.5">{hesap.iban}</p>}
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-400">Bakiye:</span>
              <span className="text-lg font-extrabold text-emerald-400">{paraFormatla(hesap.bakiye)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* İşlem Geçmişi & Filtreleme */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
            <input
              type="text"
              value={aramaMetni}
              onChange={e => { setAramaMetni(e.target.value); setSayfa(1); }}
              placeholder="İşlem açıklaması, cari veya kategori ara..."
              className="pinatype-input pinatype-input-icon"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { setFiltreTipi('hepsi'); setSayfa(1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                filtreTipi === 'hepsi' ? 'bg-[#C71140] text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              Tüm İşlemler
            </button>
            <button
              onClick={() => { setFiltreTipi('gelir'); setSayfa(1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                filtreTipi === 'gelir' ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              Gelirler (Tahsilat)
            </button>
            <button
              onClick={() => { setFiltreTipi('gider'); setSayfa(1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                filtreTipi === 'gider' ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              Giderler (Tediye)
            </button>
            <button
              onClick={() => { setFiltreTipi('virman'); setSayfa(1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                filtreTipi === 'virman' ? 'bg-amber-600 text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              Virman Transferler
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Tarih</th>
                <th>Tür</th>
                <th>Kategori</th>
                <th>Hesap</th>
                <th>İlişkili Cari</th>
                <th>Açıklama / Evrak No</th>
                <th className="text-right">Tutar</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaIslemler.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-400">
                    Kayıtlı işlem bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaIslemler.map(islem => (
                  <tr key={islem.id}>
                    <td className="text-slate-400 font-mono text-xs whitespace-nowrap">{islem.tarih}</td>
                    <td className="whitespace-nowrap">
                      {islem.islemTipi === 'gelir' && <span className="rozet rozet-yesil">GELİR</span>}
                      {islem.islemTipi === 'gider' && <span className="rozet rozet-kirmizi">GİDER</span>}
                      {islem.islemTipi === 'virman' && <span className="rozet rozet-sari">VİRMAN</span>}
                    </td>
                    <td className="font-semibold text-slate-200 whitespace-nowrap">{islem.kategori}</td>
                    <td className="text-slate-300 font-bold whitespace-nowrap">{islem.hesapAdi}</td>
                    <td className="font-semibold text-slate-200">{islem.cariUnvan || '-'}</td>
                    <td>
                      <span className="block text-slate-300">{islem.aciklama}</span>
                      {islem.evrakNo && <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">{islem.evrakNo}</span>}
                    </td>
                    <td
                      className={`text-right font-extrabold text-base whitespace-nowrap ${
                        islem.islemTipi === 'gelir'
                          ? 'text-emerald-400'
                          : islem.islemTipi === 'gider'
                          ? 'text-rose-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {islem.islemTipi === 'gelir' ? '+' : islem.islemTipi === 'gider' ? '-' : '⇄ '}{paraFormatla(islem.tutar)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Dinamik Sayfalama Barı */}
        {toplamSayfa > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400 select-none">
            <span>
              Toplam {filtrelenmisIslemler.length} kayıttan {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisIslemler.length)} arası gösteriliyor.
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

      {/* YENİ GELİR / GİDER / VİRMAN İŞLEMİ MODALI */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle size={18} className="text-[#E0184A]" />
                Yeni Finansal İşlem Ekle
              </h3>
              <button onClick={() => setModalAcik(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitIslem} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIslemTipi('gelir');
                    setKategori('Satış Tahsilatı');
                  }}
                  className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all ${
                    islemTipi === 'gelir'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-lg'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  <ArrowDownRight size={15} /> GELİR
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIslemTipi('gider');
                    setKategori('Kira Gideri');
                  }}
                  className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all ${
                    islemTipi === 'gider'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-lg'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  <ArrowUpRight size={15} /> GİDER
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIslemTipi('virman');
                    setKategori('Hesap Transferi');
                  }}
                  className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all ${
                    islemTipi === 'virman'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-lg'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  <ArrowRightLeft size={15} /> VİRMAN
                </button>
              </div>

              {/* Hesap Seçimleri (Virman İçin Çiftli) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {islemTipi === 'virman' ? 'Kaynak Hesap (Çıkan)' : 'İşlem Hesabı *'}
                  </label>
                  <select
                    value={hesapId}
                    onChange={e => setHesapId(e.target.value)}
                    className="pinatype-select text-xs"
                  >
                    {kasaBankaHesaplari.map(h => (
                      <option key={h.id} value={h.id}>
                        {h.hesapAdi} ({paraFormatla(h.bakiye)})
                      </option>
                    ))}
                  </select>
                </div>

                {islemTipi === 'virman' ? (
                  <div>
                    <label className="block text-xs font-semibold text-amber-400 mb-1">Hedef Hesap (Giren) *</label>
                    <select
                      value={hedefHesapId}
                      onChange={e => setHedefHesapId(e.target.value)}
                      className="pinatype-select text-xs border-amber-500/40"
                    >
                      {kasaBankaHesaplari.map(h => (
                        <option key={h.id} value={h.id}>
                          {h.hesapAdi} ({paraFormatla(h.bakiye)})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">İlişkili Cari (Opsiyonel)</label>
                    <select
                      value={cariId}
                      onChange={e => setCariId(e.target.value)}
                      className="pinatype-select text-xs"
                    >
                      <option value="">-- Bağımsız İşlem --</option>
                      {cariHesaplar.map(c => (
                        <option key={c.id} value={c.id}>{c.unvan}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">İşlem Kategorisi</label>
                  <input
                    type="text"
                    value={kategori}
                    onChange={e => setKategori(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Tutar (TL) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={tutar}
                    onChange={e => setTutar(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input text-xs font-mono font-bold text-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Açıklama / Not</label>
                <input
                  type="text"
                  placeholder="İşlem detayı..."
                  value={aciklama}
                  onChange={e => setAciklama(e.target.value)}
                  className="pinatype-input text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle2 size={15} /> İşlemi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

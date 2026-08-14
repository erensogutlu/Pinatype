import React, { useState } from 'react';
import {
  Package,
  PlusCircle,
  Search,
  CheckCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Edit3,
  Trash2,
  UploadCloud,
  FileSpreadsheet
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { StokUrun, StokTipi, BirimTipi } from '../../../types/muhasebe';
import { ExcelImportModal } from '../ortak/ExcelImportModal';

export const StokModulu: React.FC = () => {
  const { stoklar, stokEkle, stokDuzenle, stokSil, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [seciliFiltre, setSeciliFiltre] = useState<StokTipi | 'hepsi'>('hepsi');
  const [aramaMetni, setAramaMetni] = useState('');
  const [modalAcik, setModalAcik] = useState(false);
  const [excelImportAcik, setExcelImportAcik] = useState(false);
  const [duzenlenecekStok, setDuzenlenecekStok] = useState<StokUrun | null>(null);

  // Sayfalama & Sıralama State
  const [siralaAlani, setSiralaAlani] = useState<'ad' | 'satisFiyati' | 'miktar'>('ad');
  const [siralaYon, setSiralaYon] = useState<'asc' | 'desc'>('asc');
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Form State
  const [ad, setAd] = useState('');
  const [kod, setKod] = useState('');
  const [tip, setTip] = useState<StokTipi>('urun');
  const [kategori, setKategori] = useState('Genel');
  const [birim, setBirim] = useState<BirimTipi>('Adet');
  const [alisFiyati, setAlisFiyati] = useState<number | ''>('');
  const [satisFiyati, setSatisFiyati] = useState<number | ''>('');
  const [kdvOrani, setKdvOrani] = useState(20);
  const [miktar, setMiktar] = useState<number | ''>(10);
  const [kritikStokMiktari, setKritikStokMiktari] = useState<number | ''>(3);
  const [aciklama, setAciklama] = useState('');

  const filtrelenmisStoklar = stoklar
    .filter(stok => {
      const tipUygun = seciliFiltre === 'hepsi' || stok.tip === seciliFiltre;
      const aramaUygun =
        stok.ad.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        stok.kod.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        stok.kategori.toLowerCase().includes(aramaMetni.toLowerCase());
      return tipUygun && aramaUygun;
    })
    .sort((a, b) => {
      if (siralaAlani === 'ad') {
        return siralaYon === 'asc' ? a.ad.localeCompare(b.ad) : b.ad.localeCompare(a.ad);
      }
      if (siralaAlani === 'satisFiyati') {
        return siralaYon === 'asc' ? a.satisFiyati - b.satisFiyati : b.satisFiyati - a.satisFiyati;
      }
      if (siralaAlani === 'miktar') {
        return siralaYon === 'asc' ? a.miktar - b.miktar : b.miktar - a.miktar;
      }
      return 0;
    });

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisStoklar.length / satirSayisi));
  const mevcutSayfaStoklar = filtrelenmisStoklar.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const handleSirala = (alan: 'ad' | 'satisFiyati' | 'miktar') => {
    if (siralaAlani === alan) {
      setSiralaYon(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSiralaAlani(alan);
      setSiralaYon('asc');
    }
  };

  const handleSubmitStok = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ad.trim()) return;

    stokEkle({
      ad,
      kod: kod || `STK-${Math.floor(100 + Math.random() * 900)}`,
      tip,
      kategori,
      birim,
      alisFiyati: Number(alisFiyati) || 0,
      satisFiyati: Number(satisFiyati) || 0,
      kdvOrani: Number(kdvOrani) || 20,
      miktar: Number(miktar) || 0,
      kritikStokMiktari: Number(kritikStokMiktari) || 3,
      aciklama
    });

    toastEkle(`${ad} kartı başarıyla tanımlandı.`, 'success');
    setModalAcik(false);
    setAd('');
    setKod('');
    setAlisFiyati('');
    setSatisFiyati('');
  };

  const handleTopluStokEkle = (yeniStoklar: (Partial<StokUrun> & { ad: string })[]) => {
    yeniStoklar.forEach(s => stokEkle(s));
  };

  const handleExcelAktar = () => {
    const aktarilacak = filtrelenmisStoklar.map(s => ({
      'Stok Kodu': s.kod,
      'Ürün/Hizmet Adı': s.ad,
      'Tür': s.tip === 'urun' ? 'Fiziksel Ürün' : 'Hizmet',
      'Kategori': s.kategori,
      'Birim': s.birim,
      'Alış Fiyatı': s.alisFiyati,
      'Satış Fiyatı': s.satisFiyati,
      'KDV (%)': s.kdvOrani,
      'Mevcut Miktar': s.miktar,
      'Kritik Sınır': s.kritikStokMiktari
    }));
    excelIndir(aktarilacak, 'Pinatype_Stok_Urun_Listesi');
    toastEkle('Stok listesi Excel dosyası olarak indirildi.', 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Başlık ve Aksiyonlar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Package className="text-[#E0184A]" />
            Stok Yönetimi (Ürünler & Hizmet Kartları)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Fiziksel ürünlerinizi ve danışmanlık hizmetlerinizi tanımlayın, kritik stok seviyelerini anlık takip edin.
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
            <PlusCircle size={16} />
            Yeni Ürün / Hizmet Kartı
          </button>
        </div>
      </div>

      {/* Filtre ve Arama Barı */}
      <div className="pinatype-kart p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setSeciliFiltre('hepsi'); setSayfa(1); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              seciliFiltre === 'hepsi' ? 'bg-[#C71140] text-white shadow-lg' : 'bg-white/5 text-slate-300'
            }`}
          >
            Tüm Kartlar ({stoklar.length})
          </button>
          <button
            onClick={() => { setSeciliFiltre('urun'); setSayfa(1); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              seciliFiltre === 'urun' ? 'bg-[#C71140] text-white shadow-lg' : 'bg-white/5 text-slate-300'
            }`}
          >
            Ürünler ({stoklar.filter(s => s.tip === 'urun').length})
          </button>
          <button
            onClick={() => { setSeciliFiltre('hizmet'); setSayfa(1); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              seciliFiltre === 'hizmet' ? 'bg-[#C71140] text-white shadow-lg' : 'bg-white/5 text-slate-300'
            }`}
          >
            Hizmetler ({stoklar.filter(s => s.tip === 'hizmet').length})
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
          <input
            type="text"
            value={aramaMetni}
            onChange={e => { setAramaMetni(e.target.value); setSayfa(1); }}
            placeholder="Ürün adı, SKU veya kategori ara..."
            className="pinatype-input pinatype-input-icon"
          />
        </div>
      </div>

      {/* Stok Listesi Tablosu */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Ürün Kodu</th>
                <th onClick={() => handleSirala('ad')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">
                    Adı / Kategori <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th>Tür</th>
                <th className="text-right">Alış Fiyatı</th>
                <th onClick={() => handleSirala('satisFiyati')} className="text-right cursor-pointer select-none">
                  <div className="flex items-center justify-end gap-1">
                    Satış Fiyatı <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th className="text-center">KDV</th>
                <th onClick={() => handleSirala('miktar')} className="text-right cursor-pointer select-none">
                  <div className="flex items-center justify-end gap-1">
                    Stok Miktarı <ArrowUpDown size={13} className="text-slate-400" />
                  </div>
                </th>
                <th className="text-center">Durum</th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaStoklar.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-slate-400">
                    Arama kriterinize uygun ürün veya hizmet bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaStoklar.map(stok => {
                  const kritikDurum = stok.tip === 'urun' && stok.miktar <= stok.kritikStokMiktari;

                  return (
                    <tr key={stok.id}>
                      <td className="font-mono font-bold text-[#E0184A] whitespace-nowrap">{stok.kod}</td>
                      <td>
                        <span className="font-bold text-slate-100 block">{stok.ad}</span>
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">{stok.kategori}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        {stok.tip === 'urun' ? (
                          <span className="rozet rozet-mavi">Fiziksel Ürün</span>
                        ) : (
                          <span className="rozet rozet-sari">Hizmet</span>
                        )}
                      </td>
                      <td className="text-right text-slate-400 font-semibold whitespace-nowrap">{paraFormatla(stok.alisFiyati)}</td>
                      <td className="text-right font-extrabold text-white whitespace-nowrap">{paraFormatla(stok.satisFiyati)}</td>
                      <td className="text-center font-bold text-slate-400 whitespace-nowrap">%{stok.kdvOrani}</td>
                      <td className="text-right font-extrabold text-base whitespace-nowrap">
                        {stok.tip === 'hizmet' ? (
                          <span className="text-slate-400 text-xs font-semibold whitespace-nowrap">Sınırsız (Hizmet)</span>
                        ) : (
                          <span className={kritikDurum ? 'text-amber-400' : 'text-emerald-400'}>
                            {stok.miktar} {stok.birim}
                          </span>
                        )}
                      </td>
                      <td className="text-center whitespace-nowrap">
                        {stok.tip === 'hizmet' ? (
                          <span className="rozet rozet-yesil">Aktif Hizmet</span>
                        ) : kritikDurum ? (
                          <span className="rozet rozet-kirmizi animate-pulse">
                            Kritik Stok
                          </span>
                        ) : (
                          <span className="rozet rozet-yesil">Stok Yeterli</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setDuzenlenecekStok(stok)}
                            className="p-1 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                            title="Ürünü Düzenle"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => {
                              stokSil(stok.id);
                              toastEkle(`${stok.ad} Başarıyla Silindi!`, 'success');
                            }}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                            title="Ürünü Sil"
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

        {/* Sayfalama Barı */}
        {toplamSayfa > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400 select-none">
            <span>
              Toplam {filtrelenmisStoklar.length} karttan {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisStoklar.length)} arası gösteriliyor.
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

      {/* YENİ ÜRÜN / HİZMET EKLEME MODALI */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package size={18} className="text-[#E0184A]" />
                Yeni Ürün / Hizmet Kartı
              </h3>
              <button onClick={() => setModalAcik(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitStok} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTip('urun')}
                  className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                    tip === 'urun'
                      ? 'bg-[#C71140] text-white border-[#C71140]'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  Fiziksel Ürün
                </button>
                <button
                  type="button"
                  onClick={() => setTip('hizmet')}
                  className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                    tip === 'hizmet'
                      ? 'bg-[#C71140] text-white border-[#C71140]'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  Hizmet Kartı
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Ürün / Hizmet Adı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: ProBook Ultrabook 16GB"
                  value={ad}
                  onChange={e => setAd(e.target.value)}
                  className="pinatype-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Ürün Kodu (SKU)</label>
                  <input
                    type="text"
                    placeholder="Otomatik Üretilir"
                    value={kod}
                    onChange={e => setKod(e.target.value)}
                    className="pinatype-input font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Kategori</label>
                  <input
                    type="text"
                    placeholder="Örn: Bilgisayar"
                    value={kategori}
                    onChange={e => setKategori(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Satış Fiyati (TL) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={satisFiyati}
                    onChange={e => setSatisFiyati(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input text-xs font-mono font-bold text-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Alış Fiyatı (TL)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={alisFiyati}
                    onChange={e => setAlisFiyati(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input text-xs font-mono"
                  />
                </div>
              </div>

              {tip === 'urun' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Başlangıç Stok Miktarı</label>
                    <input
                      type="number"
                      min="0"
                      value={miktar}
                      onChange={e => setMiktar(e.target.value === '' ? '' : Number(e.target.value))}
                      className="pinatype-input text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Kritik Stok Eşiği</label>
                    <input
                      type="number"
                      min="1"
                      value={kritikStokMiktari}
                      onChange={e => setKritikStokMiktari(e.target.value === '' ? '' : Number(e.target.value))}
                      className="pinatype-input text-xs font-mono text-amber-400"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle size={15} /> Kartı Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STOK DÜZENLEME MODALI */}
      {duzenlenecekStok && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart p-6 w-full max-w-lg space-y-4 shadow-2xl border border-white/20">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit3 className="text-amber-400" size={18} /> Stok / Hizmet Kartını Düzenle
              </h3>
              <button onClick={() => setDuzenlenecekStok(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                stokDuzenle(duzenlenecekStok);
                toastEkle(`${duzenlenecekStok.ad} Stok Kartı Güncellendi!`, 'success');
                setDuzenlenecekStok(null);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="text-slate-400 font-bold block mb-1">Ürün / Hizmet Adı *</label>
                <input
                  type="text"
                  value={duzenlenecekStok.ad}
                  onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, ad: e.target.value })}
                  className="pinatype-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Stok Kodu</label>
                  <input
                    type="text"
                    value={duzenlenecekStok.kod}
                    onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, kod: e.target.value })}
                    className="pinatype-input font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Kategori</label>
                  <input
                    type="text"
                    value={duzenlenecekStok.kategori}
                    onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, kategori: e.target.value })}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Alış Fiyatı (TL)</label>
                  <input
                    type="number"
                    value={duzenlenecekStok.alisFiyati}
                    onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, alisFiyati: Number(e.target.value) })}
                    className="pinatype-input font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Satış Fiyatı (TL)</label>
                  <input
                    type="number"
                    value={duzenlenecekStok.satisFiyati}
                    onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, satisFiyati: Number(e.target.value) })}
                    className="pinatype-input font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">KDV Oranı (%)</label>
                  <input
                    type="number"
                    value={duzenlenecekStok.kdvOrani}
                    onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, kdvOrani: Number(e.target.value) })}
                    className="pinatype-input font-mono"
                  />
                </div>
              </div>

              {duzenlenecekStok.tip === 'urun' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">Mevcut Stok Miktarı</label>
                    <input
                      type="number"
                      value={duzenlenecekStok.miktar}
                      onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, miktar: Number(e.target.value) })}
                      className="pinatype-input font-mono text-emerald-400 font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">Kritik Stok Eşiği</label>
                    <input
                      type="number"
                      value={duzenlenecekStok.kritikStokMiktari}
                      onChange={e => setDuzenlenecekStok({ ...duzenlenecekStok, kritikStokMiktari: Number(e.target.value) })}
                      className="pinatype-input font-mono text-amber-400"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button type="button" onClick={() => setDuzenlenecekStok(null)} className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold">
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
        tip="stok"
        acik={excelImportAcik}
        onKapat={() => setExcelImportAcik(false)}
        onBasarili={handleTopluStokEkle}
      />
    </div>
  );
};

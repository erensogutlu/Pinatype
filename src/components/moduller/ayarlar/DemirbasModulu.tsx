import React, { useState, useEffect } from 'react';
import { Landmark, TrendingDown, Plus, Calendar, DollarSign, CheckCircle, Trash2, X, PlusCircle, Edit } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { Demirbas } from '../../../types/muhasebe';

const VARSAYILAN_DEMIRBASLAR: Demirbas[] = [
  {
    id: 'dmb-1',
    kod: 'DMB-001',
    ad: 'MacBook Pro 16 inç M3 Max (Yazılım)',
    kategori: 'Bilgisayar',
    alinisTarihi: '2024-01-15',
    alinisFiyati: 120000,
    amortismanSuresiYil: 5,
    birikmisAmortisman: 48000,
    netDefterDegeri: 72000
  },
  {
    id: 'dmb-2',
    kod: 'DMB-002',
    ad: 'Ford Transit Sevkiyat Aracı 2023',
    kategori: 'Araç',
    alinisTarihi: '2023-06-10',
    alinisFiyati: 950000,
    amortismanSuresiYil: 5,
    birikmisAmortisman: 380000,
    netDefterDegeri: 570000
  }
];

export const DemirbasModulu: React.FC = () => {
  const { paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [demirbaslar, setDemirbaslar] = useState<Demirbas[]>(() => {
    const kayitli = localStorage.getItem('pinatype_demirbaslar');
    return kayitli ? JSON.parse(kayitli) : VARSAYILAN_DEMIRBASLAR;
  });

  useEffect(() => {
    localStorage.setItem('pinatype_demirbaslar', JSON.stringify(demirbaslar));
  }, [demirbaslar]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [kod, setKod] = useState(`DMB-00${demirbaslar.length + 1}`);
  const [ad, setAd] = useState('');
  const [kategori, setKategori] = useState<'Araç' | 'Bilgisayar' | 'Makine' | 'Mobilya' | 'Diğer'>('Bilgisayar');
  const [alinisTarihi, setAlinisTarihi] = useState(new Date().toISOString().split('T')[0]);
  const [alinisFiyati, setAlinisFiyati] = useState<number | ''>('');
  const [amortismanSuresiYil, setAmortismanSuresiYil] = useState(5);

  const handleModalAc = (demirbas?: Demirbas) => {
    if (demirbas) {
      setDuzenlenenId(demirbas.id);
      setKod(demirbas.kod);
      setAd(demirbas.ad);
      setKategori(demirbas.kategori);
      setAlinisTarihi(demirbas.alinisTarihi);
      setAlinisFiyati(demirbas.alinisFiyati);
      setAmortismanSuresiYil(demirbas.amortismanSuresiYil);
    } else {
      setDuzenlenenId(null);
      setKod(`DMB-00${demirbaslar.length + 1}`);
      setAd('');
      setKategori('Bilgisayar');
      setAlinisTarihi(new Date().toISOString().split('T')[0]);
      setAlinisFiyati('');
      setAmortismanSuresiYil(5);
    }
    setModalAcik(true);
  };

  const handleYeniDemirbasEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ad.trim()) {
      toastEkle('Lütfen demirbaş adını giriniz.', 'error');
      return;
    }
    if (!alinisFiyati || Number(alinisFiyati) <= 0) {
      toastEkle('Lütfen geçerli bir alış fiyatı giriniz.', 'error');
      return;
    }

    const fiyat = Number(alinisFiyati);

    if (duzenlenenId) {
      setDemirbaslar(prev => prev.map(d => d.id === duzenlenenId ? {
        ...d,
        kod: kod.trim() || d.kod,
        ad: ad.trim(),
        kategori,
        alinisTarihi,
        alinisFiyati: fiyat,
        amortismanSuresiYil,
        netDefterDegeri: Math.max(0, fiyat - d.birikmisAmortisman)
      } : d));
      toastEkle(`${ad.trim()} sabit kıymeti güncellendi.`, 'success');
    } else {
      const yeniDemirbas: Demirbas = {
        id: `dmb-${Date.now()}`,
        kod: kod.trim() || `DMB-${Math.floor(100 + Math.random() * 900)}`,
        ad: ad.trim(),
        kategori,
        alinisTarihi,
        alinisFiyati: fiyat,
        amortismanSuresiYil,
        birikmisAmortisman: 0,
        netDefterDegeri: fiyat
      };

      setDemirbaslar(prev => [yeniDemirbas, ...prev]);
      toastEkle(`${yeniDemirbas.ad} sabit kıymeti başarıyla eklendi.`, 'success');
    }

    // Formu Sıfırla
    setDuzenlenenId(null);
    setAd('');
    setAlinisFiyati('');
    setKod(`DMB-00${demirbaslar.length + 2}`);
    setModalAcik(false);
  };

  const handleYillikAmortismanAyir = () => {
    setDemirbaslar(prev => prev.map(d => {
      const yillikAmortisman = d.alinisFiyati / d.amortismanSuresiYil;
      const yeniBirikmis = Math.min(d.alinisFiyati, d.birikmisAmortisman + yillikAmortisman);
      return {
        ...d,
        birikmisAmortisman: yeniBirikmis,
        netDefterDegeri: d.alinisFiyati - yeniBirikmis
      };
    }));

    toastEkle('Dönem Sonu VUK Amortisman Payları Hesaplandı ve Muhasebeleştirildi.', 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Landmark className="text-sky-400" />
            Sabit Kıymet & VUK Amortisman Demirbaş Yönetimi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Şirketinize ait demirbaşları (araç, bilgisayar, makine) kaydedin, yıllık VUK Amortisman Paylarını ve Net Defter Değerlerini takip edin.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button onClick={handleYillikAmortismanAyir} className="btn-ikincil text-xs py-2 px-3.5 flex items-center gap-1.5">
            <TrendingDown size={15} className="text-rose-400" />
            Yıllık Amortisman Payı Hesapla
          </button>

          <button onClick={() => handleModalAc()} className="btn-pinatype text-xs py-2 px-4 flex items-center gap-1.5">
            <PlusCircle size={16} />
            Yeni Demirbaş Ekle
          </button>
        </div>
      </div>

      {/* Demirbaş Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Landmark size={16} className="text-sky-400" /> Şirket Demirbaş Portföyü ({demirbaslar.length})
        </h3>

        {demirbaslar.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz kayıtlı bir demirbaş bulunmuyor.</p>
            <button
              onClick={() => handleModalAc()}
              className="btn-pinatype text-xs mx-auto"
            >
              <PlusCircle size={15} /> İlk Demirbaşı Ekle
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Kod</th>
                  <th className="pb-3">Demirbaş Adı</th>
                  <th className="pb-3">Kategori</th>
                  <th className="pb-3">Alış Tarihi</th>
                  <th className="pb-3 text-right">Alış Fiyatı</th>
                  <th className="pb-3 text-center">Faydalı Ömür</th>
                  <th className="pb-3 text-right">Birikmiş Amortisman</th>
                  <th className="pb-3 text-right">Net Defter Değeri</th>
                  <th className="pb-3 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {demirbaslar.map(d => (
                  <tr key={d.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-mono font-bold text-sky-400">{d.kod}</td>
                    <td className="py-3 font-bold text-white">{d.ad}</td>
                    <td className="py-3"><span className="rozet rozet-mavi">{d.kategori}</span></td>
                    <td className="py-3 font-mono text-slate-400">{d.alinisTarihi}</td>
                    <td className="py-3 text-right font-mono font-bold text-white">{paraFormatla(d.alinisFiyati)}</td>
                    <td className="py-3 text-center font-mono">{d.amortismanSuresiYil} Yıl</td>
                    <td className="py-3 text-right font-mono text-rose-400 font-bold">{paraFormatla(d.birikmisAmortisman)}</td>
                    <td className="py-3 text-right font-mono font-extrabold text-emerald-400">{paraFormatla(d.netDefterDegeri)}</td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleModalAc(d)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
                          title="Demirbaşı Düzenle"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => {
                            setDemirbaslar(prev => prev.filter(item => item.id !== d.id));
                            toastEkle(`${d.ad} Demirbaş Kaydı Silindi!`, 'success');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Demirbaş Kaydını Sil"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Yeni / Düzenleme Demirbaş Ekle Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-sky-400" size={18} />
                {duzenlenenId ? 'Sabit Kıymeti / Demirbaşı Düzenle' : 'Yeni Sabit Kıymet / Demirbaş Kaydı'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniDemirbasEkle} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Demirbaş Kodu *</label>
                  <input
                    type="text"
                    required
                    value={kod}
                    onChange={e => setKod(e.target.value)}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Demirbaş Adı / Model *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Dell PowerEdge R750 Sunucu"
                    value={ad}
                    onChange={e => setAd(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Kategori *</label>
                  <select
                    value={kategori}
                    onChange={e => setKategori(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="Bilgisayar" className="bg-slate-900 text-white">Bilgisayar & IT Donanım</option>
                    <option value="Araç" className="bg-slate-900 text-white">Şirket Aracı / Nakliye</option>
                    <option value="Makine" className="bg-slate-900 text-white">Makine & Üretim Teçhizatı</option>
                    <option value="Mobilya" className="bg-slate-900 text-white">Mobilya & Büro Donanımı</option>
                    <option value="Diğer" className="bg-slate-900 text-white">Diğer Sabit Kıymetler</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Faydalı Ömür (Amortisman Yılı) *</label>
                  <select
                    value={amortismanSuresiYil}
                    onChange={e => setAmortismanSuresiYil(Number(e.target.value))}
                    className="pinatype-input"
                  >
                    <option value={3} className="bg-slate-900 text-white">3 Yıl (%33.33)</option>
                    <option value={4} className="bg-slate-900 text-white">4 Yıl (%25.00)</option>
                    <option value={5} className="bg-slate-900 text-white">5 Yıl (%20.00 - Standart)</option>
                    <option value={10} className="bg-slate-900 text-white">10 Yıl (%10.00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Alış Fiyatı (TL) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="0.00"
                    value={alinisFiyati}
                    onChange={e => setAlinisFiyati(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Alış Tarihi *</label>
                  <input
                    type="date"
                    required
                    value={alinisTarihi}
                    onChange={e => setAlinisTarihi(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalAcik(false)}
                  className="btn-ikincil py-2 px-4 text-xs"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn-pinatype py-2 px-4 text-xs flex items-center gap-1.5"
                >
                  <PlusCircle size={15} />
                  {duzenlenenId ? 'Demirbaşı Güncelle' : 'Demirbaşı Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

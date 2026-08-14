import React, { useState, useEffect } from 'react';
import { Target, PieChart, TrendingUp, Plus, User, DollarSign, Trash2, X, PlusCircle, Edit } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { MasrafMerkezi } from '../../../types/muhasebe';

const VARSAYILAN_MASRAF_MERKEZLERI: MasrafMerkezi[] = [
  {
    id: 'mm-1',
    kod: 'MM-101',
    ad: 'E-Ticaret Web Yazılım Projesi X',
    sorumlu: 'Can Polat',
    butceTL: 250000,
    harcananTL: 145000,
    kalanTL: 105000
  },
  {
    id: 'mm-2',
    kod: 'MM-102',
    ad: '2026 Dijital Pazarlama Kampanyaları',
    sorumlu: 'Ayşe Demir',
    butceTL: 180000,
    harcananTL: 162000,
    kalanTL: 18000
  },
  {
    id: 'mm-3',
    kod: 'MM-103',
    ad: 'Saha Satış & Distribütör Ağı',
    sorumlu: 'Mehmet Yılmaz',
    butceTL: 400000,
    harcananTL: 210000,
    kalanTL: 190000
  }
];

export const MasrafMerkeziModulu: React.FC = () => {
  const { paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [masrafMerkezleri, setMasrafMerkezleri] = useState<MasrafMerkezi[]>(() => {
    const kayitli = localStorage.getItem('pinatype_masraf_merkezleri');
    return kayitli ? JSON.parse(kayitli) : VARSAYILAN_MASRAF_MERKEZLERI;
  });

  useEffect(() => {
    localStorage.setItem('pinatype_masraf_merkezleri', JSON.stringify(masrafMerkezleri));
  }, [masrafMerkezleri]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [kod, setKod] = useState(`MM-${masrafMerkezleri.length + 104}`);
  const [ad, setAd] = useState('');
  const [sorumlu, setSorumlu] = useState('');
  const [butceTL, setButceTL] = useState<number | ''>('');
  const [harcananTL, setHarcananTL] = useState<number | ''>(0);

  const handleModalAc = (mm?: MasrafMerkezi) => {
    if (mm) {
      setDuzenlenenId(mm.id);
      setKod(mm.kod);
      setAd(mm.ad);
      setSorumlu(mm.sorumlu);
      setButceTL(mm.butceTL);
      setHarcananTL(mm.harcananTL);
    } else {
      setDuzenlenenId(null);
      setKod(`MM-${masrafMerkezleri.length + 104}`);
      setAd('');
      setSorumlu('');
      setButceTL('');
      setHarcananTL(0);
    }
    setModalAcik(true);
  };

  const handleYeniMasrafMerkezi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ad.trim()) {
      toastEkle('Lütfen proje / masraf merkezi adını giriniz.', 'error');
      return;
    }
    if (!butceTL || Number(butceTL) <= 0) {
      toastEkle('Lütfen geçerli bir bütçe tutarı giriniz.', 'error');
      return;
    }

    const b = Number(butceTL);
    const h = Number(harcananTL) || 0;

    if (duzenlenenId) {
      setMasrafMerkezleri(prev => prev.map(m => m.id === duzenlenenId ? {
        ...m,
        kod: kod.trim() || m.kod,
        ad: ad.trim(),
        sorumlu: sorumlu.trim() || 'Genel Yönetim',
        butceTL: b,
        harcananTL: h,
        kalanTL: Math.max(0, b - h)
      } : m));
      toastEkle(`"${ad.trim()}" projesi güncellendi.`, 'success');
    } else {
      const yeni: MasrafMerkezi = {
        id: `mm-${Date.now()}`,
        kod: kod.trim() || `MM-${Math.floor(100 + Math.random() * 900)}`,
        ad: ad.trim(),
        sorumlu: sorumlu.trim() || 'Genel Yönetim',
        butceTL: b,
        harcananTL: h,
        kalanTL: Math.max(0, b - h)
      };

      setMasrafMerkezleri(prev => [yeni, ...prev]);
      toastEkle(`"${yeni.ad}" projesi başarıyla tanımlandı.`, 'success');
    }

    // Formu Sıfırla
    setDuzenlenenId(null);
    setAd('');
    setSorumlu('');
    setButceTL('');
    setHarcananTL(0);
    setKod(`MM-${masrafMerkezleri.length + 105}`);
    setModalAcik(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Target className="text-rose-400" />
            Proje & Masraf Merkezleri (Cost Center & Bütçe Analizi)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Giderlerinizi projelere ve departmanlara bağlayın, yıllık bütçelerin gerçekleşme ve sapma oranlarını takip edin.
          </p>
        </div>

        <button onClick={() => handleModalAc()} className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto">
          <PlusCircle size={16} /> Yeni Masraf Merkezi Ekle
        </button>
      </div>

      {/* Masraf Merkezleri Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {masrafMerkezleri.map(mm => {
          const dolulukOrani = Math.round((mm.harcananTL / mm.butceTL) * 100);
          return (
            <div key={mm.id} className="pinatype-kart p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono font-bold text-rose-400">{mm.kod}</span>
                <div className="flex items-center gap-2">
                  <span className={`rozet ${dolulukOrani > 85 ? 'rozet-kirmizi' : 'rozet-yesil'}`}>
                    %{dolulukOrani} KULLANILDI
                  </span>
                  <button
                    onClick={() => handleModalAc(mm)}
                    className="p-1 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
                    title="Masraf Merkezini Düzenle"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    onClick={() => {
                      setMasrafMerkezleri(prev => prev.filter(item => item.id !== mm.id));
                      toastEkle(`${mm.ad} Masraf Merkezi Silindi!`, 'success');
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    title="Masraf Merkezini Sil"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <h4 className="text-sm font-bold text-white">{mm.ad}</h4>
              <p className="text-xs text-slate-400 flex items-center gap-1"><User size={13} /> Sorumlu: {mm.sorumlu}</p>

              {/* Bütçe İlerleme Çubuğu */}
              <div className="space-y-1 pt-2">
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${dolulukOrani > 85 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, dolulukOrani)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono pt-1 text-slate-400">
                  <span>Harcanan: <strong className="text-white">{paraFormatla(mm.harcananTL)}</strong></span>
                  <span>Bütçe: <strong className="text-slate-300">{paraFormatla(mm.butceTL)}</strong></span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Yeni Masraf Merkezi Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-rose-400" size={18} />
                {duzenlenenId ? 'Proje / Masraf Merkezini Düzenle' : 'Yeni Proje / Masraf Merkezi Tanımla'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniMasrafMerkezi} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Masraf Kodu *</label>
                  <input
                    type="text"
                    required
                    value={kod}
                    onChange={e => setKod(e.target.value)}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Proje / Departman Adı *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: 2026 Ar-Ge İnovasyon Projesi"
                    value={ad}
                    onChange={e => setAd(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Sorumlu Yönetici / Departman *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Zeynep Kaya (Yazılım Direktörü)"
                  value={sorumlu}
                  onChange={e => setSorumlu(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Ayrılan Toplam Bütçe (TL) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="0.00"
                    value={butceTL}
                    onChange={e => setButceTL(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Mevcut Harcanan Tutar (TL)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={harcananTL}
                    onChange={e => setHarcananTL(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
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
                  {duzenlenenId ? 'Projeyi Güncelle' : 'Projeyi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

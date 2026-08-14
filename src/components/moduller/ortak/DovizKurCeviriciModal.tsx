import React, { useState } from 'react';
import {
  TrendingUp,
  ArrowRightLeft,
  DollarSign,
  Copy,
  Check,
  X,
  RefreshCw,
  Building
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';

interface DovizKurCeviriciModalProps {
  acik: boolean;
  onKapat: () => void;
}

export const DovizKurCeviriciModal: React.FC<DovizKurCeviriciModalProps> = ({ acik, onKapat }) => {
  const { dovizKurlari, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [tutar, setTutar] = useState<number>(1000);
  const [kaynakDoviz, setKaynakDoviz] = useState<'TRY' | 'USD' | 'EUR' | 'GBP'>('USD');
  const [hedefDoviz, setHedefDoviz] = useState<'TRY' | 'USD' | 'EUR' | 'GBP'>('TRY');
  const [kopyalandi, setKopyalandi] = useState(false);

  // Kurları TL cinsinden al
  const kurTLDegeri = (pb: 'TRY' | 'USD' | 'EUR' | 'GBP'): number => {
    if (pb === 'TRY') return 1;
    if (pb === 'USD') return dovizKurlari.USD || 33.85;
    if (pb === 'EUR') return dovizKurlari.EUR || 36.90;
    if (pb === 'GBP') return dovizKurlari.GBP || 43.10;
    return 1;
  };

  // Hesaplama: Kaynak Tutarı * Kaynak Kur / Hedef Kur
  const kaynakKur = kurTLDegeri(kaynakDoviz);
  const hedefKur = kurTLDegeri(hedefDoviz);
  const tlKarsiligi = tutar * kaynakKur;
  const hesaplananSonuc = tlKarsiligi / hedefKur;

  const handleYonDegistir = () => {
    const eskiKaynak = kaynakDoviz;
    setKaynakDoviz(hedefDoviz);
    setHedefDoviz(eskiKaynak);
  };

  const handleKopyala = () => {
    navigator.clipboard.writeText(hesaplananSonuc.toFixed(2));
    setKopyalandi(true);
    toastEkle('Hesaplanan tutar panoya kopyalandı.', 'success');
    setTimeout(() => setKopyalandi(false), 2000);
  };

  if (!acik) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div
        className="w-full max-w-lg bg-[#0F172A] border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp text-slate-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <TrendingUp size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                TCMB Canlı Döviz Çevirici
              </h2>
              <p className="text-xs text-slate-400">T.C. Merkez Bankası resmi döviz kuru hesaplayıcısı</p>
            </div>
          </div>
          <button
            onClick={onKapat}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        {/* Canlı Kur Gösterge Şeridi */}
        <div className="grid grid-cols-3 gap-2 p-4 bg-black/30 border-b border-white/5 text-center text-xs">
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
            <span className="text-slate-400 text-[11px] block">USD / TL</span>
            <span className="font-bold text-emerald-400 text-sm">₺{dovizKurlari.USD}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
            <span className="text-slate-400 text-[11px] block">EUR / TL</span>
            <span className="font-bold text-emerald-400 text-sm">₺{dovizKurlari.EUR}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
            <span className="text-slate-400 text-[11px] block">GBP / TL</span>
            <span className="font-bold text-emerald-400 text-sm">₺{dovizKurlari.GBP}</span>
          </div>
        </div>

        {/* Çevirici Form Alanı */}
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Dönüştürülecek Tutar</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                step="any"
                value={tutar}
                onChange={e => setTutar(Number(e.target.value) || 0)}
                className="pinatype-input text-base font-bold text-white flex-1"
                placeholder="0.00"
              />
              <select
                value={kaynakDoviz}
                onChange={e => setKaynakDoviz(e.target.value as any)}
                className="pinatype-input w-28 font-bold bg-white/10 text-white"
              >
                <option value="TRY">TRY (₺)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>

          {/* Yön Değiştirme Butonu */}
          <div className="flex justify-center -my-2">
            <button
              onClick={handleYonDegistir}
              title="Para Birimlerini Değiştir"
              className="p-2 rounded-full bg-white/10 hover:bg-[#C71140] text-slate-300 hover:text-white transition-all shadow-md transform hover:rotate-180 duration-300"
            >
              <ArrowRightLeft size={16} />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Hedef Para Birimi</label>
            <select
              value={hedefDoviz}
              onChange={e => setHedefDoviz(e.target.value as any)}
              className="pinatype-input w-full font-bold bg-white/10 text-white"
            >
              <option value="TRY">TRY - Türk Lirası (₺)</option>
              <option value="USD">USD - Amerikan Doları ($)</option>
              <option value="EUR">EUR - Euro (€)</option>
              <option value="GBP">GBP - İngiliz Sterlini (£)</option>
            </select>
          </div>

          {/* Sonuç Kartı */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-blue-500/10 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Hesaplanan Karşılık:</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {hesaplananSonuc.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {hedefDoviz}
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                1 {kaynakDoviz} = {(kaynakKur / hedefKur).toFixed(4)} {hedefDoviz}
              </span>
            </div>

            <button
              onClick={handleKopyala}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-emerald-500 text-white transition-all flex items-center gap-1.5 text-xs font-bold shadow-lg"
              title="Tutarı Kopyala"
            >
              {kopyalandi ? <Check size={16} className="text-emerald-300" /> : <Copy size={16} />}
              <span className="hidden sm:inline">{kopyalandi ? 'Kopyalandı' : 'Kopyala'}</span>
            </button>
          </div>
        </div>

        {/* Alt Bilgi */}
        <div className="p-4 bg-black/40 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1 text-[11px]">
            <Building size={14} className="text-[#C71140]" />
            <span>Kaynak: TCMB (Türkiye Cumhuriyet Merkez Bankası)</span>
          </div>
          <button
            onClick={onKapat}
            className="btn-pinatype text-xs py-1.5 px-4 rounded-xl"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
};

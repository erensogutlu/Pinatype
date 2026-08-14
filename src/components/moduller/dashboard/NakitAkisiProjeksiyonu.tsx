import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  ShieldCheck,
  CreditCard,
  FileText
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';

export const NakitAkisiProjeksiyonu: React.FC = () => {
  const {
    kasaBankaHesaplari,
    faturalar,
    cekler,
    paraFormatla
  } = useMuhasebe();

  const [periyot, setPeriyot] = useState<30 | 60>(30);

  const hesaplama = useMemo(() => {
    const mevcutKasa = kasaBankaHesaplari.reduce((t, h) => t + h.bakiye, 0);
    const bugun = new Date();
    const bugunTime = bugun.getTime();
    const hedefGun = periyot;

    let beklenenTahsilat = 0;
    let beklenenOdeme = 0;
    let cekTahsilat = 0;
    let cekOdeme = 0;

    // Satış ve Alış Faturaları
    faturalar.forEach(f => {
      if (f.durum === 'bekliyor' || f.durum === 'gecikmede') {
        const vadeTime = new Date(f.vadeTarihi).getTime();
        const gunFarki = Math.round((vadeTime - bugunTime) / (1000 * 60 * 60 * 24));

        if (gunFarki <= hedefGun) {
          if (f.faturaTipi === 'satis') {
            beklenenTahsilat += f.genelToplam;
          } else {
            beklenenOdeme += f.genelToplam;
          }
        }
      }
    });

    // Çek ve Senetler
    cekler.forEach(c => {
      if (c.durum === 'portfoyde') {
        const vadeTime = new Date(c.vadeTarihi).getTime();
        const gunFarki = Math.round((vadeTime - bugunTime) / (1000 * 60 * 60 * 24));

        if (gunFarki <= hedefGun) {
          if (c.tur === 'alinan') {
            cekTahsilat += c.tutar;
          } else {
            cekOdeme += c.tutar;
          }
        }
      }
    });

    const toplamGelecekGiris = beklenenTahsilat + cekTahsilat;
    const toplamGelecekCikis = beklenenOdeme + cekOdeme;
    const tahminiSonBakiye = mevcutKasa + toplamGelecekGiris - toplamGelecekCikis;

    // Hafta bazında projeksiyon adımları
    const donemler = [
      { ad: 'Mevcut Bakiye (Bugün)', bakiye: mevcutKasa, giris: 0, cikis: 0 },
      {
        ad: '+7 Gün Sonra',
        bakiye: mevcutKasa + (toplamGelecekGiris * 0.25) - (toplamGelecekCikis * 0.2),
        giris: toplamGelecekGiris * 0.25,
        cikis: toplamGelecekCikis * 0.2
      },
      {
        ad: '+15 Gün Sonra',
        bakiye: mevcutKasa + (toplamGelecekGiris * 0.55) - (toplamGelecekCikis * 0.5),
        giris: toplamGelecekGiris * 0.3,
        cikis: toplamGelecekCikis * 0.3
      },
      {
        ad: `+${periyot} Gün Sonra`,
        bakiye: tahminiSonBakiye,
        giris: toplamGelecekGiris * 0.45,
        cikis: toplamGelecekCikis * 0.5
      }
    ];

    return {
      mevcutKasa,
      beklenenTahsilat,
      beklenenOdeme,
      cekTahsilat,
      cekOdeme,
      toplamGelecekGiris,
      toplamGelecekCikis,
      tahminiSonBakiye,
      donemler
    };
  }, [kasaBankaHesaplari, faturalar, cekler, periyot]);

  return (
    <div className="pinatype-kart p-6 space-y-6">
      {/* Üst Başlık & Butonlar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <TrendingUp size={18} />
            </span>
            <h3 className="text-base font-bold text-white tracking-tight">
              Gelecek Nakit Akışı & Likidite Projeksiyonu
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Fatura vadeleri ve çek ödeme takvimine göre önümüzdeki {periyot} günün tahmini kasa eğrisi
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-xl border border-white/10 self-start">
          <button
            onClick={() => setPeriyot(30)}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              periyot === 30 ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            30 Günlük
          </button>
          <button
            onClick={() => setPeriyot(60)}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              periyot === 60 ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            60 Günlük
          </button>
        </div>
      </div>

      {/* 3'lü KPI Özeti */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-center justify-between text-emerald-400 text-xs font-semibold">
            <span>Beklenen Toplam Giriş</span>
            <ArrowUpRight size={16} />
          </div>
          <div className="text-lg font-black text-emerald-300 mt-1">
            {paraFormatla(hesaplama.toplamGelecekGiris)}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
            <span>Faturalar: {paraFormatla(hesaplama.beklenenTahsilat)}</span>
            <span>•</span>
            <span>Çekler: {paraFormatla(hesaplama.cekTahsilat)}</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <div className="flex items-center justify-between text-red-400 text-xs font-semibold">
            <span>Beklenen Toplam Çıkış</span>
            <ArrowDownRight size={16} />
          </div>
          <div className="text-lg font-black text-red-300 mt-1">
            {paraFormatla(hesaplama.toplamGelecekCikis)}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
            <span>Faturalar: {paraFormatla(hesaplama.beklenenOdeme)}</span>
            <span>•</span>
            <span>Çekler: {paraFormatla(hesaplama.cekOdeme)}</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-center justify-between text-blue-400 text-xs font-semibold">
            <span>{periyot} Gün Sonraki Tahmini Bakiye</span>
            <Wallet size={16} />
          </div>
          <div className={`text-lg font-black mt-1 ${hesaplama.tahminiSonBakiye >= 0 ? 'text-blue-300' : 'text-red-400'}`}>
            {paraFormatla(hesaplama.tahminiSonBakiye)}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Mevcut: {paraFormatla(hesaplama.mevcutKasa)} (Net Fark: {paraFormatla(hesaplama.tahminiSonBakiye - hesaplama.mevcutKasa)})
          </div>
        </div>
      </div>

      {/* Dönemsel İlerleme Çizelgesi */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Dönemsel Tahmin Aşamaları
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {hesaplama.donemler.map((d, index) => (
            <div
              key={index}
              className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all space-y-2 relative overflow-hidden"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-200">{d.ad}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                  Adım {index + 1}
                </span>
              </div>

              <div className="text-base font-bold text-white">
                {paraFormatla(d.bakiye)}
              </div>

              {index > 0 && (
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5 font-mono">
                  <span className="text-emerald-400">+{paraFormatla(d.giris)}</span>
                  <span className="text-red-400">-{paraFormatla(d.cikis)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

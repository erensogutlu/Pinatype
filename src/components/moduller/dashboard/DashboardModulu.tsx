import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Users,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  FileText,
  Package,
  Activity,
  CheckCircle2,
  PieChart,
  BarChart3
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { NakitAkisiProjeksiyonu } from './NakitAkisiProjeksiyonu';

export const DashboardModulu: React.FC = () => {
  const { dashboardOzet, nakitAkisiData, kasaIslemleri, stoklar, cariHesaplar, setAktifSekme, paraFormatla } = useMuhasebe();

  const kritikStoklar = stoklar.filter(s => s.miktar <= s.kritikStokMiktari);
  const sonIslemler = kasaIslemleri.slice(0, 5);

  const enCokSatanUrunler = [
    { ad: 'ProBook Ultrabook 16GB i7', miktar: 14, oran: 85, tutar: 539000 },
    { ad: 'Kurumsal Web Yazılım & Portal', miktar: 40, oran: 70, tutar: 100000 },
    { ad: '4K Ultra HD 27" Monitör', miktar: 8, oran: 50, tutar: 95200 },
    { ad: 'Ergonomik Kablosuz Klavye', miktar: 3, oran: 30, tutar: 7350 }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Karşılama Barı */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Genel Durum ve Finansal Bakış
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pinatype bulut altyapısında anlık nakit akışınız, alacaklarınız, borçlarınız ve stok durumunuz.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAktifSekme('fatura')}
            className="btn-pinatype text-xs py-2.5 px-4"
          >
            <PlusCircle size={16} />
            Yeni Satış Faturası
          </button>
        </div>
      </div>

      {/* KPI Kartları (4 Temel Finansal Gösterge) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Likidite */}
        <div className="pinatype-kart p-5 space-y-3 pinatype-kart-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Toplam Net Likidite</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Wallet size={20} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-white block">
              {paraFormatla(dashboardOzet.netBakiye)}
            </span>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
              <ArrowUpRight size={14} /> Tüm Kasa ve Bankalar
            </span>
          </div>
        </div>

        {/* Toplam Müşteri Alacakları */}
        <div className="pinatype-kart p-5 space-y-3 pinatype-kart-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Müşteri Alacakları</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <TrendingUp size={20} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-blue-400 block">
              {paraFormatla(dashboardOzet.toplamAlacak)}
            </span>
            <span className="text-[11px] text-slate-400 font-semibold block mt-1">
              Tahsil Edilecek Faturalar
            </span>
          </div>
        </div>

        {/* Tedarikçi Borçları */}
        <div className="pinatype-kart p-5 space-y-3 pinatype-kart-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tedarikçi Borçları</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <TrendingDown size={20} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-rose-400 block">
              {paraFormatla(dashboardOzet.toplamBorc)}
            </span>
            <span className="text-[11px] text-slate-400 font-semibold block mt-1">
              Ödenecek Alış Faturaları
            </span>
          </div>
        </div>

        {/* Bekleyen Çek Portföyü */}
        <div className="pinatype-kart p-5 space-y-3 pinatype-kart-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Çek & Senet Portföyü</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Activity size={20} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-amber-400 block">
              {paraFormatla(dashboardOzet.toplamCekPortfoyu)}
            </span>
            <span className="text-[11px] text-slate-400 font-semibold block mt-1">
              Portföy & Takastaki Çekler
            </span>
          </div>
        </div>
      </div>

      {/* Orta Panel: Grafikler ve Analizler */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol 2 Kolon: Aylık Nakit Akış Çizelgesi */}
        <div className="pinatype-kart p-6 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 size={18} className="text-[#C71140]" />
                Aylık Gelir - Gider Nakit Akışı (2026)
              </h3>
              <p className="text-xs text-slate-400">Son 8 ayın tahsilat ve tediye karşılaştırma analizi.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span> Gelir
              </span>
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span> Gider
              </span>
            </div>
          </div>

          {/* Bar Grafiği Görselleştirmesi */}
          <div className="space-y-4 pt-2">
            {nakitAkisiData.map(veri => {
              const maxTutar = 350000;
              const gelirYuzde = Math.min(100, (veri.gelir / maxTutar) * 100);
              const giderYuzde = Math.min(100, (veri.gider / maxTutar) * 100);

              return (
                <div key={veri.ay} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300 w-16">{veri.ay}</span>
                    <div className="flex gap-4 text-[11px] font-mono">
                      <span className="text-emerald-400">+{paraFormatla(veri.gelir)}</span>
                      <span className="text-rose-400">-{paraFormatla(veri.gider)}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden flex">
                      <div
                        style={{ width: `${gelirYuzde}%` }}
                        className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                      />
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden flex">
                      <div
                        style={{ width: `${giderYuzde}%` }}
                        className="bg-gradient-to-r from-rose-500 to-red-400 h-full rounded-full transition-all duration-500"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sağ Kolon: En Çok Satan Ürünler Görsel Analitiği */}
        <div className="pinatype-kart p-6 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PieChart size={18} className="text-[#C71140]" />
              En Çok Satan Ürünler Analizi
            </h3>
            <p className="text-xs text-slate-400">En yüksek ciro üreten ilk 4 ürün/hizmet.</p>
          </div>

          <div className="space-y-4">
            {enCokSatanUrunler.map(urun => (
              <div key={urun.ad} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-200 truncate max-w-[180px]">{urun.ad}</span>
                  <span className="text-emerald-400">{paraFormatla(urun.tutar)}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${urun.oran}%` }}
                    className="bg-gradient-to-r from-[#C71140] to-rose-400 h-full rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Likidite & Gelecek Nakit Akışı Projeksiyon Kartı */}
      <NakitAkisiProjeksiyonu />

      {/* Alt Panel: Kritik Stok Uyarıları ve Son Kasa Hareketleri */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kritik Stok Uyarı Kartı */}
        <div className="pinatype-kart p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-amber-400" size={20} />
              <h3 className="text-base font-bold text-white">Kritik Stok Uyarısı</h3>
            </div>
            <button
              onClick={() => setAktifSekme('stok')}
              className="text-xs text-[#E0184A] hover:underline font-semibold"
            >
              Tüm Stokları Gör →
            </button>
          </div>

          {kritikStoklar.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">Tüm ürünleriniz yeterli stok seviyesindedir.</p>
          ) : (
            <div className="space-y-3">
              {kritikStoklar.map(stok => (
                <div
                  key={stok.id}
                  className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-slate-200 text-xs block">{stok.ad}</span>
                    <span className="text-[11px] text-slate-400 font-mono">SKU: {stok.kod}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-amber-400 block">
                      {stok.miktar} {stok.birim} Kalan
                    </span>
                    <span className="text-[10px] text-slate-400">Kritik Eşik: {stok.kritikStokMiktari}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Son Kasa Hareketleri */}
        <div className="pinatype-kart p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="text-blue-400" size={20} />
              <h3 className="text-base font-bold text-white">Son Kasa & Banka İşlemleri</h3>
            </div>
            <button
              onClick={() => setAktifSekme('kasa')}
              className="text-xs text-[#E0184A] hover:underline font-semibold"
            >
              Tüm Hareketler →
            </button>
          </div>

          <div className="space-y-3">
            {sonIslemler.map(islem => (
              <div
                key={islem.id}
                className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-slate-200 text-xs block">{islem.aciklama}</span>
                  <span className="text-[11px] text-slate-400">{islem.hesapAdi} • {islem.tarih}</span>
                </div>
                <span className={`text-xs font-black ${islem.islemTipi === 'gelir' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {islem.islemTipi === 'gelir' ? '+' : '-'}{paraFormatla(islem.tutar)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

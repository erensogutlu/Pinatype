import React, { useState, useMemo } from 'react';
import {
  Bell,
  AlertTriangle,
  Clock,
  Package,
  CreditCard,
  FileCheck,
  CheckCheck,
  ChevronRight,
  X,
  ArrowUpRight
} from 'lucide-react';
import { useMuhasebe } from '../../context/MuhasebeContext';

interface BildirimCekmecesiProps {
  acik: boolean;
  onKapat: () => void;
}

export interface BildirimOgesi {
  id: string;
  tur: 'fatura' | 'stok' | 'cek' | 'mutabakat';
  oncelik: 'yuksek' | 'orta' | 'bilgi';
  baslik: string;
  aciklama: string;
  tarih: string;
  sekmeHedef: string;
}

export const BildirimCekmecesi: React.FC<BildirimCekmecesiProps> = ({ acik, onKapat }) => {
  const {
    faturalar,
    stoklar,
    cekler,
    mutabakatlar,
    setAktifSekme,
    paraFormatla
  } = useMuhasebe();

  const [okunanlar, setOkunanlar] = useState<string[]>([]);
  const [filtre, setFiltre] = useState<'hepsi' | 'fatura' | 'stok' | 'cek'>('hepsi');

  const bildirimler = useMemo<BildirimOgesi[]>(() => {
    const list: BildirimOgesi[] = [];
    const bugunStr = new Date().toISOString().split('T')[0];
    const bugunTime = new Date(bugunStr).getTime();

    // 1. Gecikmiş ve Vadesi Yaklaşan Faturalar
    faturalar.forEach(fat => {
      if (fat.durum === 'bekliyor' || fat.durum === 'gecikmede') {
        const vadeTime = new Date(fat.vadeTarihi).getTime();
        const farkGun = Math.round((vadeTime - bugunTime) / (1000 * 60 * 60 * 24));

        if (farkGun < 0) {
          list.push({
            id: `notif-fat-gecikme-${fat.id}`,
            tur: 'fatura',
            oncelik: 'yuksek',
            baslik: `Gecikmiş Fatura: ${fat.faturaNo}`,
            aciklama: `${fat.cariUnvan} carisine ait ${paraFormatla(fat.genelToplam)} tutarındaki faturanın vadesi ${Math.abs(farkGun)} gün gecikti.`,
            tarih: fat.vadeTarihi,
            sekmeHedef: 'fatura'
          });
        } else if (farkGun <= 7) {
          list.push({
            id: `notif-fat-vade-${fat.id}`,
            tur: 'fatura',
            oncelik: 'orta',
            baslik: `Fatura Vadesi Yaklaşıyor: ${fat.faturaNo}`,
            aciklama: `${fat.cariUnvan} carisine ait ${paraFormatla(fat.genelToplam)} tutarındaki faturanın vadesine ${farkGun === 0 ? 'BUGÜN' : `${farkGun} gün`} kaldı.`,
            tarih: fat.vadeTarihi,
            sekmeHedef: 'fatura'
          });
        }
      }
    });

    // 2. Kritik Stok Sınırındaki Ürünler
    stoklar.forEach(stok => {
      if (stok.tip === 'urun' && stok.miktar <= stok.kritikStokMiktari) {
        list.push({
          id: `notif-stk-${stok.id}`,
          tur: 'stok',
          oncelik: stok.miktar === 0 ? 'yuksek' : 'orta',
          baslik: stok.miktar === 0 ? `Stok Tükendi: ${stok.ad}` : `Kritik Stok Uyarısı: ${stok.ad}`,
          aciklama: `${stok.kod} kodlu ürün mevcut stok (${stok.miktar} ${stok.birim}), kritik sınır (${stok.kritikStokMiktari} ${stok.birim}) altına indi.`,
          tarih: bugunStr,
          sekmeHedef: 'stok'
        });
      }
    });

    // 3. Yaklaşan Çek Vadeleri
    cekler.forEach(cek => {
      if (cek.durum === 'portfoyde') {
        const vadeTime = new Date(cek.vadeTarihi).getTime();
        const farkGun = Math.round((vadeTime - bugunTime) / (1000 * 60 * 60 * 24));

        if (farkGun <= 7 && farkGun >= 0) {
          list.push({
            id: `notif-cek-${cek.id}`,
            tur: 'cek',
            oncelik: farkGun <= 2 ? 'yuksek' : 'orta',
            baslik: `Çek Vadesi Yaklaştı: #${cek.cekNo}`,
            aciklama: `${cek.kesideci || cek.alacakliUnvan || 'Müşteri'} tarafından verilen ${paraFormatla(cek.tutar)} tutarındaki çekin vadesine ${farkGun === 0 ? 'BUGÜN' : `${farkGun} gün`} kaldı.`,
            tarih: cek.vadeTarihi,
            sekmeHedef: 'cek'
          });
        }
      }
    });

    // 4. Bekleyen Mutabakatlar
    mutabakatlar.forEach(mtb => {
      if (mtb.durum === 'bekliyor') {
        list.push({
          id: `notif-mtb-${mtb.id}`,
          tur: 'mutabakat',
          oncelik: 'bilgi',
          baslik: `Bekleyen Mutabakat: ${mtb.cariUnvan}`,
          aciklama: `${mtb.donem} dönemine ait ${paraFormatla(mtb.bakiye)} tutarındaki bakiye mutabakatı onay bekliyor.`,
          tarih: mtb.olusturmaTarihi,
          sekmeHedef: 'mutabakat'
        });
      }
    });

    return list;
  }, [faturalar, stoklar, cekler, mutabakatlar, paraFormatla]);

  const filtrelenenBildirimler = useMemo(() => {
    return bildirimler.filter(b => {
      if (filtre === 'hepsi') return true;
      return b.tur === filtre;
    });
  }, [bildirimler, filtre]);

  const okunmamisSayisi = useMemo(() => {
    return bildirimler.filter(b => !okunanlar.includes(b.id)).length;
  }, [bildirimler, okunanlar]);

  const tumunuOkunduYap = () => {
    setOkunanlar(bildirimler.map(b => b.id));
  };

  const bildirimTikla = (b: BildirimOgesi) => {
    if (!okunanlar.includes(b.id)) {
      setOkunanlar(prev => [...prev, b.id]);
    }
    setAktifSekme(b.sekmeHedef);
    onKapat();
  };

  if (!acik) return null;

  return (
    <>
      {/* Karartma Arka Planı */}
      <div
        onClick={onKapat}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 animate-fadeIn"
      />

      {/* Bildirim Çekmecesi */}
      <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#0A0E17] border-l border-white/10 shadow-2xl z-50 flex flex-col animate-slideLeft text-slate-200">
        {/* Çekmece Başlığı */}
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between shrink-0 bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C71140]/20 text-[#C71140]">
              <Bell size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Bildirim & Uyarı Merkezi
                {okunmamisSayisi > 0 && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#C71140] text-white">
                    {okunmamisSayisi}
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-slate-400">Vade, stok ve mutabakat hatırlatmaları</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {okunmamisSayisi > 0 && (
              <button
                onClick={tumunuOkunduYap}
                title="Tümünü Okundu Say"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 text-xs flex items-center gap-1"
              >
                <CheckCheck size={16} />
              </button>
            )}
            <button
              onClick={onKapat}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Filtre Butonları */}
        <div className="px-5 py-2.5 border-b border-white/10 flex items-center gap-1.5 bg-white/[0.01] overflow-x-auto">
          <button
            onClick={() => setFiltre('hepsi')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filtre === 'hepsi' ? 'bg-[#C71140] text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Tümü ({bildirimler.length})
          </button>
          <button
            onClick={() => setFiltre('fatura')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filtre === 'fatura' ? 'bg-[#C71140] text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Faturalar
          </button>
          <button
            onClick={() => setFiltre('stok')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filtre === 'stok' ? 'bg-[#C71140] text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Kritik Stok
          </button>
          <button
            onClick={() => setFiltre('cek')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filtre === 'cek' ? 'bg-[#C71140] text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Çek/Senet
          </button>
        </div>

        {/* Bildirim Kartları Listesi */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtrelenenBildirimler.length === 0 ? (
            <div className="py-20 text-center text-slate-500">
              <CheckCheck size={36} className="mx-auto mb-2 text-emerald-400 opacity-60" />
              <p className="text-sm font-semibold text-slate-300">Harika! Bekleyen kritik uyarı yok.</p>
              <p className="text-xs text-slate-500 mt-1">Tüm fatura vadeleri ve stok durumları kontrol altında.</p>
            </div>
          ) : (
            filtrelenenBildirimler.map(b => {
              const okundu = okunanlar.includes(b.id);
              return (
                <div
                  key={b.id}
                  onClick={() => bildirimTikla(b)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer relative group ${
                    okundu
                      ? 'bg-white/[0.02] border-white/5 opacity-70 hover:opacity-100 hover:border-white/20'
                      : b.oncelik === 'yuksek'
                      ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/60 shadow-lg shadow-red-500/5'
                      : b.oncelik === 'orta'
                      ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/60'
                      : 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500/60'
                  }`}
                >
                  {!okundu && (
                    <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-[#C71140] ring-2 ring-black" />
                  )}

                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                        b.tur === 'fatura'
                          ? 'bg-blue-500/20 text-blue-400'
                          : b.tur === 'stok'
                          ? 'bg-amber-500/20 text-amber-400'
                          : b.tur === 'cek'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-purple-500/20 text-purple-400'
                      }`}
                    >
                      {b.tur === 'fatura' && <Clock size={16} />}
                      {b.tur === 'stok' && <Package size={16} />}
                      {b.tur === 'cek' && <CreditCard size={16} />}
                      {b.tur === 'mutabakat' && <FileCheck size={16} />}
                    </div>

                    <div className="flex-1 min-w-0 pr-4">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                        {b.baslik}
                      </h4>
                      <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                        {b.aciklama}
                      </p>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[10px] text-slate-400">
                        <span>Tarih/Vade: {b.tarih}</span>
                        <span className="text-[#C71140] font-semibold flex items-center gap-0.5 group-hover:underline">
                          İncele <ArrowUpRight size={11} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Alt Bilgi */}
        <div className="p-3 bg-black/40 border-t border-white/10 text-center text-[11px] text-slate-500">
          Pinatype Ön Muhasebe Otomatik Bildirim Sistemi
        </div>
      </div>
    </>
  );
};

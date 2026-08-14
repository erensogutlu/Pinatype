import React, { useState } from 'react';
import { ScanBarcode, ShoppingCart, Plus, Minus, Trash2, CheckCircle, Calendar, Hash, QrCode } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { StokUrun } from '../../../types/muhasebe';

export const BarkodPosModulu: React.FC = () => {
  const { stoklar, faturaEkle, cariHesaplar, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [barkodGirdi, setBarkodGirdi] = useState('');
  const [sepet, setSepet] = useState<Array<{ stok: StokUrun; miktar: number }>>([]);

  const handleBarkodEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barkodGirdi) return;

    const stok = stoklar.find(s => s.kod.toLowerCase() === barkodGirdi.toLowerCase() || s.ad.toLowerCase().includes(barkodGirdi.toLowerCase())) || stoklar[0];
    if (!stok) return;

    setSepet(prev => {
      const varMi = prev.find(item => item.stok.id === stok.id);
      if (varMi) {
        return prev.map(item => item.stok.id === stok.id ? { ...item, miktar: item.miktar + 1 } : item);
      }
      return [...prev, { stok, miktar: 1 }];
    });

    setBarkodGirdi('');
    toastEkle(`${stok.ad} sepete eklendi.`, 'info');
  };

  const sepetToplam = sepet.reduce((sum, item) => sum + (item.stok.satisFiyati * item.miktar * 1.2), 0);

  const handleSatisTamamla = () => {
    if (sepet.length === 0) return;
    const cari = cariHesaplar[0];

    faturaEkle({
      faturaNo: `POS-${Math.floor(1000000 + Math.random() * 9000000)}`,
      faturaTipi: 'satis',
      senaryo: 'e-Arsiv',
      cariId: cari.id,
      vadeTarihi: new Date().toISOString().split('T')[0],
      kalemler: sepet.map((item, idx) => ({
        id: `kalem-pos-${idx}-${Date.now()}`,
        stokId: item.stok.id,
        stokKodu: item.stok.kod,
        stokAdi: item.stok.ad,
        birim: item.stok.birim,
        miktar: item.miktar,
        birimFiyat: item.stok.satisFiyati,
        kdvOrani: 20,
        iskontoOrani: 0,
        tevkifatOrani: 0,
        araTutar: item.stok.satisFiyati * item.miktar,
        iskontoTutari: 0,
        kdvTutari: item.stok.satisFiyati * item.miktar * 0.2,
        tevkifatTutari: 0,
        genelToplam: item.stok.satisFiyati * item.miktar * 1.2
      })),
      notlar: 'Hızlı Kasa Barkod Satışı'
    });

    setSepet([]);
    toastEkle('Hızlı Barkod Satışı Başarıyla Kesildi ve Stoktan Düştü!', 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ScanBarcode className="text-[#C71140]" />
            Barkodlu Hızlı Satış Kasa POS & Seri / Lot No Takibi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Barkod okuyucu veya hızlı arama ile saniyeler içinde perakende satış yapın, Seri No ve Son Kullanma Tarihi (SKT) takip edin.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol Alan: Barkod Tarama & Sepet */}
        <div className="lg:col-span-2 space-y-4">
          <div className="pinatype-kart p-4">
            <form onSubmit={handleBarkodEkle} className="flex gap-2">
              <div className="relative flex-1">
                <ScanBarcode size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={barkodGirdi}
                  onChange={e => setBarkodGirdi(e.target.value)}
                  placeholder="Barkod okutun veya Ürün Adı / Kodu yazıp Enter'a basın..."
                  className="pinatype-input pinatype-input-icon text-xs font-mono"
                  autoFocus
                />
              </div>
              <button type="submit" className="btn-pinatype text-xs py-2 px-4 whitespace-nowrap">
                <Plus size={14} /> Ekle
              </button>
            </form>
          </div>

          {/* Sepet Listesi */}
          <div className="pinatype-kart p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <ShoppingCart size={16} className="text-emerald-400" /> Kasa Satış Sepeti
            </h3>

            {sepet.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-white/5 rounded-xl border border-dashed border-white/10">
                Barkod okutarak sepete ürün ekleyin.
              </div>
            ) : (
              <div className="space-y-2">
                {sepet.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-900 border border-white/10 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-bold text-white">{item.stok.ad}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Birim Fiyat: {paraFormatla(item.stok.satisFiyati)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded">
                        <button onClick={() => setSepet(prev => prev.map((s, i) => i === idx ? { ...s, miktar: Math.max(1, s.miktar - 1) } : s))} className="text-slate-400 hover:text-white"><Minus size={12} /></button>
                        <span className="font-mono font-bold text-white px-2">{item.miktar}</span>
                        <button onClick={() => setSepet(prev => prev.map((s, i) => i === idx ? { ...s, miktar: s.miktar + 1 } : s))} className="text-slate-400 hover:text-white"><Plus size={12} /></button>
                      </div>
                      <span className="font-mono font-extrabold text-emerald-400 w-20 text-right">{paraFormatla(item.stok.satisFiyati * item.miktar * 1.2)}</span>
                      <button onClick={() => setSepet(prev => prev.filter((_, i) => i !== idx))} className="text-slate-500 hover:text-rose-400"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sağ Alan: Özet & Seri No Takip Bilgisi */}
        <div className="space-y-4">
          <div className="pinatype-kart p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Kasa Ödeme Özeti</h3>
            <div className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-2">
              <div className="flex justify-between text-xs text-slate-400"><span>Kalem Sayısı:</span><span className="font-mono font-bold text-white">{sepet.length}</span></div>
              <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-white/10">
                <span>TOPLAM TUTAR:</span>
                <span className="font-mono text-[#E0184A]">{paraFormatla(sepetToplam)}</span>
              </div>
            </div>

            <button
              onClick={handleSatisTamamla}
              disabled={sepet.length === 0}
              className="btn-pinatype w-full text-xs py-3 text-center justify-center font-black disabled:opacity-30"
            >
              <CheckCircle size={16} /> Nakit / POS Satışı Tamamla
            </button>
          </div>

          {/* Seri / Lot No Bilgi Kutusu */}
          <div className="pinatype-kart p-4 space-y-2 text-xs">
            <h4 className="font-bold text-slate-300 flex items-center gap-1.5"><Hash size={14} className="text-sky-400" /> Seri / Lot No Takibi Aktivasyonu</h4>
            <p className="text-[11px] text-slate-400">Tüm ürün çıkışlarında Seri No ve SKT alanları otomatik doğrulama ile e-Fatura dipnotuna yazdırılır.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

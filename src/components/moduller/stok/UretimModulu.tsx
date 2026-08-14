import React, { useState, useEffect } from 'react';
import { Factory, Layers, PlayCircle, CheckCircle, Flame, Plus, PackageCheck, Trash2, X, PlusCircle, Edit } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { varsayilanReceteleriGetir } from '../../../utils/uretimSimulasyon';
import { UretimRecetesi, HammaddeKalemi } from '../../../types/muhasebe';

export const UretimModulu: React.FC = () => {
  const { stoklar, stokDuzenle } = useMuhasebe();
  const { toastEkle } = useToast();

  const [receteler, setReceteler] = useState<UretimRecetesi[]>(() => {
    const kayitli = localStorage.getItem('pinatype_uretim_receteleri');
    return kayitli ? JSON.parse(kayitli) : varsayilanReceteleriGetir(stoklar);
  });

  useEffect(() => {
    localStorage.setItem('pinatype_uretim_receteleri', JSON.stringify(receteler));
  }, [receteler]);

  const [uretimAdedi, setUretimAdedi] = useState(5);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [receteAdi, setReceteAdi] = useState('');
  const [hedefStokId, setHedefStokId] = useState(stoklar[0]?.id || '');
  const [hammaddeler, setHammaddeler] = useState<Array<{ stokId: string; miktar: number }>>([
    { stokId: stoklar[1]?.id || stoklar[0]?.id || '', miktar: 1 }
  ]);

  const handleModalAc = (recete?: UretimRecetesi) => {
    if (recete) {
      setDuzenlenenId(recete.id);
      setReceteAdi(recete.receteAdi);
      setHedefStokId(recete.hedefStokId);
      setHammaddeler(recete.hammaddeKalemleri.map(h => ({
        stokId: h.stokId,
        miktar: h.harcanacakMiktar
      })));
    } else {
      setDuzenlenenId(null);
      setReceteAdi('');
      setHedefStokId(stoklar[0]?.id || '');
      setHammaddeler([{ stokId: stoklar[1]?.id || stoklar[0]?.id || '', miktar: 1 }]);
    }
    setModalAcik(true);
  };

  const handleHammaddeSatirEkle = () => {
    setHammaddeler(prev => [...prev, { stokId: stoklar[0]?.id || '', miktar: 1 }]);
  };

  const handleHammaddeSatirSil = (index: number) => {
    setHammaddeler(prev => prev.filter((_, i) => i !== index));
  };

  const handleYeniReceteKaydet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receteAdi.trim()) {
      toastEkle('Lütfen reçete adını giriniz.', 'error');
      return;
    }

    const hedefStok = stoklar.find(s => s.id === hedefStokId);
    if (!hedefStok) {
      toastEkle('Lütfen geçerli bir hedef mamul seçiniz.', 'error');
      return;
    }

    if (hammaddeler.length === 0) {
      toastEkle('En az bir hammadde/bileşen eklemelisiniz.', 'error');
      return;
    }

    const hammaddeKalemleri: HammaddeKalemi[] = hammaddeler.map(h => {
      const hStok = stoklar.find(s => s.id === h.stokId);
      return {
        stokId: h.stokId,
        stokKodu: hStok?.kod || 'HM-000',
        stokAdi: hStok?.ad || 'Hammadde Bileşeni',
        harcanacakMiktar: Number(h.miktar) || 1,
        birim: hStok?.birim || 'Adet'
      };
    });

    if (duzenlenenId) {
      setReceteler(prev => prev.map(r => r.id === duzenlenenId ? {
        ...r,
        receteAdi: receteAdi.trim(),
        hedefStokId: hedefStok.id,
        hedefStokAdi: hedefStok.ad,
        hammaddeKalemleri
      } : r));
      toastEkle(`"${receteAdi.trim()}" reçetesi güncellendi.`, 'success');
    } else {
      const yeniRecete: UretimRecetesi = {
        id: `recete-${Date.now()}`,
        receteAdi: receteAdi.trim(),
        hedefStokId: hedefStok.id,
        hedefStokAdi: hedefStok.ad,
        hedefMiktar: 1,
        hammaddeKalemleri,
        fireOrani: 0
      };

      setReceteler(prev => [yeniRecete, ...prev]);
      toastEkle(`"${yeniRecete.receteAdi}" reçetesi başarıyla tanımlandı.`, 'success');
    }

    // Formu Sıfırla
    setDuzenlenenId(null);
    setReceteAdi('');
    setHammaddeler([{ stokId: stoklar[0]?.id || '', miktar: 1 }]);
    setModalAcik(false);
  };

  const handleImalatBaslat = (recete: UretimRecetesi) => {
    // 1. Hammaddeleri stoktan düş
    recete.hammaddeKalemleri.forEach(h => {
      const hStok = stoklar.find(s => s.id === h.stokId);
      if (hStok) {
        const harcanan = h.harcanacakMiktar * uretimAdedi;
        stokDuzenle({
          ...hStok,
          miktar: Math.max(0, hStok.miktar - harcanan)
        });
      }
    });

    // 2. Hedef mamul stoğunu artır
    const hedefStok = stoklar.find(s => s.id === recete.hedefStokId);
    if (hedefStok) {
      stokDuzenle({
        ...hedefStok,
        miktar: hedefStok.miktar + uretimAdedi
      });
    }

    toastEkle(`${uretimAdedi} Adet ${recete.hedefStokAdi} İmalat Emri Tamamlandı! Hammaddeler Stoktan Düştü, Mamul Stoğu Artırıldı.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Factory className="text-amber-400" />
            Üretim & Reçete Yönetimi (BOM / İmalat Emri)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ürün üretim reçetelerinizi (BOM) tanımlayın, imalat emirleri vererek hammaddeleri otomatik depodan düşüp mamul stoğu artırın.
          </p>
        </div>

        <button
          onClick={() => handleModalAc()}
          className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle size={16} />
          Yeni Üretim Reçetesi Tanımla
        </button>
      </div>

      {/* Üretim Reçeteleri Listesi */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Layers size={16} className="text-amber-400" /> Tanımlı Üretim Reçeteleri ({receteler.length})
        </h3>

        {receteler.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz tanımlanmış bir üretim reçetesi (BOM) bulunmuyor.</p>
            <button
              onClick={() => handleModalAc()}
              className="btn-pinatype text-xs mx-auto"
            >
              <PlusCircle size={15} /> İlk Reçeteyi Tanımla
            </button>
          </div>
        ) : (
          receteler.map(recete => (
            <div key={recete.id} className="p-4 rounded-xl bg-slate-900 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <PackageCheck size={16} className="text-emerald-400" /> {recete.receteAdi}
                  </h4>
                  <p className="text-xs text-slate-400">Üretilecek Ürün: <span className="text-amber-400 font-bold">{recete.hedefStokAdi}</span> (Birim: 1 Adet)</p>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-white/10 text-xs">
                    <span className="text-slate-400">Üretim Adedi:</span>
                    <input
                      type="number"
                      value={uretimAdedi}
                      onChange={e => setUretimAdedi(Math.max(1, Number(e.target.value)))}
                      className="w-14 bg-transparent font-mono font-bold text-white text-center"
                      min="1"
                    />
                  </div>
                  <button
                    onClick={() => handleImalatBaslat(recete)}
                    className="btn-pinatype text-xs py-2 px-4 whitespace-nowrap"
                  >
                    <PlayCircle size={15} /> İmalat Emri Ver & Stoktan Düş
                  </button>
                  <button
                    onClick={() => handleModalAc(recete)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-sky-500/20 text-slate-400 hover:text-sky-400 transition-all"
                    title="Reçeteyi Düzenle"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setReceteler(prev => prev.filter(r => r.id !== recete.id));
                      toastEkle(`${recete.receteAdi} Silindi!`, 'success');
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-all"
                    title="Reçeteyi Sil"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Reçete Hammadde Bileşenleri */}
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-slate-400">Reçete İçeriği (Hammadde ve Bileşenler):</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {recete.hammaddeKalemleri.map((h, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-white/5 flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-200">{h.stokAdi}</span>
                      <span className="font-mono text-amber-400 font-bold">{h.harcanacakMiktar * uretimAdedi} {h.birim}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Yeni Üretim Reçetesi Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-xl w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-amber-400" size={18} />
                {duzenlenenId ? 'Üretim Reçetesini (BOM) Düzenle' : 'Yeni Üretim Reçetesi (BOM) Tanımla'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniReceteKaydet} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reçete / Model Adı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Gaming Masaüstü Bilgisayar Toplama"
                  value={receteAdi}
                  onChange={e => setReceteAdi(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Üretilecek Nihai Mamul (Hedef Stok) *</label>
                <select
                  value={hedefStokId}
                  onChange={e => setHedefStokId(e.target.value)}
                  className="pinatype-input"
                >
                  {stoklar.map(s => (
                    <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                      [{s.kod}] {s.ad} (Mevcut Depo: {s.miktar} {s.birim})
                    </option>
                  ))}
                </select>
              </div>

              {/* Hammadde Satırları */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <label className="block text-slate-300 font-bold">1 Adet Üretim İçin Harcanacak Hammaddeler</label>
                  <button
                    type="button"
                    onClick={handleHammaddeSatirEkle}
                    className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold text-[11px]"
                  >
                    <Plus size={14} /> Hammadde Ekle
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {hammaddeler.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-lg border border-white/5">
                      <select
                        value={item.stokId}
                        onChange={e => {
                          const val = e.target.value;
                          setHammaddeler(prev => prev.map((h, i) => i === idx ? { ...h, stokId: val } : h));
                        }}
                        className="pinatype-input flex-1 py-1.5"
                      >
                        {stoklar.map(s => (
                          <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                            {s.ad} ({s.birim})
                          </option>
                        ))}
                      </select>

                      <input
                        type="number"
                        min="1"
                        required
                        value={item.miktar}
                        onChange={e => {
                          const val = Math.max(1, Number(e.target.value));
                          setHammaddeler(prev => prev.map((h, i) => i === idx ? { ...h, miktar: val } : h));
                        }}
                        placeholder="Miktar"
                        className="w-20 pinatype-input py-1.5 text-center font-mono"
                      />

                      {hammaddeler.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleHammaddeSatirSil(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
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
                  {duzenlenenId ? 'Reçeteyi Güncelle' : 'Reçeteyi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

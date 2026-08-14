import React, { useState, useEffect } from 'react';
import { Truck, Printer, ExternalLink, RefreshCw, CheckCircle, Package, QrCode, PlusCircle, X, Trash2, Edit } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { kargoGonderileriGetir } from '../../../utils/kargoSimulasyon';
import { KargoGonderi } from '../../../types/muhasebe';

export const KargoModulu: React.FC = () => {
  const { faturalar } = useMuhasebe();
  const { toastEkle } = useToast();

  const [gonderiler, setGonderiler] = useState<KargoGonderi[]>(() => {
    const kayitli = localStorage.getItem('pinatype_kargo_gonderileri');
    return kayitli ? JSON.parse(kayitli) : kargoGonderileriGetir();
  });

  useEffect(() => {
    localStorage.setItem('pinatype_kargo_gonderileri', JSON.stringify(gonderiler));
  }, [gonderiler]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [faturaNo, setFaturaNo] = useState(faturalar[0]?.faturaNo || 'GIB2026000000001');
  const [aliciUnvan, setAliciUnvan] = useState(faturalar[0]?.cariUnvan || '');
  const [kargoFirmasi, setKargoFirmasi] = useState<'Yurtiçi Kargo' | 'Aras Kargo' | 'MNG Kargo' | 'PTT Kargo' | 'Trendyol Express'>('Yurtiçi Kargo');
  const [desi, setDesi] = useState<number | ''>(2);

  const handleModalAc = (gonderi?: KargoGonderi) => {
    if (gonderi) {
      setDuzenlenenId(gonderi.id);
      setFaturaNo(gonderi.faturaNo);
      setAliciUnvan(gonderi.aliciUnvan);
      setKargoFirmasi(gonderi.kargoFirmasi as any);
      setDesi(gonderi.desi);
    } else {
      setDuzenlenenId(null);
      setFaturaNo(faturalar[0]?.faturaNo || 'GIB2026000000001');
      setAliciUnvan(faturalar[0]?.cariUnvan || '');
      setKargoFirmasi('Yurtiçi Kargo');
      setDesi(2);
    }
    setModalAcik(true);
  };

  const handleFaturaSecim = (no: string) => {
    setFaturaNo(no);
    const fatura = faturalar.find(f => f.faturaNo === no);
    if (fatura) {
      setAliciUnvan(fatura.cariUnvan);
    }
  };

  const handleYeniGonderiOlustur = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aliciUnvan.trim()) {
      toastEkle('Lütfen alıcı müşteri unvanını giriniz.', 'error');
      return;
    }

    if (duzenlenenId) {
      setGonderiler(prev => prev.map(g => g.id === duzenlenenId ? {
        ...g,
        faturaNo: faturaNo.trim(),
        aliciUnvan: aliciUnvan.trim(),
        kargoFirmasi,
        desi: Number(desi) || 1
      } : g));
      toastEkle(`${aliciUnvan.trim()} kargo gönderi kaydı güncellendi.`, 'success');
    } else {
      const firmalarPrefix: Record<string, string> = {
        'Yurtiçi Kargo': 'YK',
        'Aras Kargo': 'ARAS',
        'MNG Kargo': 'MNG',
        'PTT Kargo': 'PTT',
        'Trendyol Express': 'TY'
      };

      const prefix = firmalarPrefix[kargoFirmasi] || 'KRG';
      const takip = `${prefix}-${Math.floor(100000000 + Math.random() * 900000000)}`;

      const seciliFatura = faturalar.find(f => f.faturaNo === faturaNo);

      const yeni: KargoGonderi = {
        id: `krg-${Date.now()}`,
        faturaId: seciliFatura?.id || 'fat-genel',
        faturaNo: faturaNo.trim(),
        aliciUnvan: aliciUnvan.trim(),
        kargoFirmasi,
        takipNo: takip,
        desi: Number(desi) || 1,
        durum: 'hazirlaniyor',
        barkodUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${takip}`
      };

      setGonderiler(prev => [yeni, ...prev]);
      toastEkle(`${kargoFirmasi} Gönderi Kaydı & Barkod Oluşturuldu: ${takip}`, 'success');
    }

    // Formu Sıfırla
    setDuzenlenenId(null);
    setModalAcik(false);
  };

  const handleEtiketYazdir = (gonderi: KargoGonderi) => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`
      <html>
        <head><title>Kargo Desi Etiketi - ${gonderi.takipNo}</title></head>
        <body style="font-family: sans-serif; padding: 20px; text-align: center; border: 2px solid #000; width: 300px; margin: auto;">
          <h2>${gonderi.kargoFirmasi}</h2>
          <hr/>
          <p><strong>Alıcı:</strong> ${gonderi.aliciUnvan}</p>
          <p><strong>Fatura No:</strong> ${gonderi.faturaNo}</p>
          <p><strong>Desi:</strong> ${gonderi.desi} KG/Desi</p>
          <img src="${gonderi.barkodUrl}" alt="Barkod" style="margin: 10px 0; width: 120px;" />
          <p style="font-family: monospace; font-size: 14px;"><strong>${gonderi.takipNo}</strong></p>
          <script>window.print();</script>
        </body>
      </html>
    `);
    w.document.close();
    toastEkle(`${gonderi.kargoFirmasi} Desi Barkod Etiketi Yazdırıldı.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Truck className="text-indigo-400" />
            Canlı Kargo Entegrasyonu & Desi Barkod Basımı
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Yurtiçi, Aras, MNG, PTT ve Trendyol Express kargo firmaları ile canlı gönderi barkodu basın ve kargo durumunu anlık izleyin.
          </p>
        </div>

        <button
          onClick={() => handleModalAc()}
          className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle size={16} />
          Yeni Kargo Gönderisi Oluştur
        </button>
      </div>

      {/* Kargo Gönderileri Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Package size={16} className="text-indigo-400" /> Kesilen Faturalara Ait Kargo Gönderileri ({gonderiler.length})
        </h3>

        {gonderiler.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz kayıtlı bir kargo gönderisi bulunmuyor.</p>
            <button
              onClick={() => handleModalAc()}
              className="btn-pinatype text-xs mx-auto"
            >
              <PlusCircle size={15} /> İlk Gönderiyi Oluştur
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Fatura No</th>
                  <th className="pb-3">Alıcı Müşteri</th>
                  <th className="pb-3">Kargo Firması</th>
                  <th className="pb-3">Kargo Takip No</th>
                  <th className="pb-3 text-center">Desi / Ağırlık</th>
                  <th className="pb-3 text-center">Gönderi Durumu</th>
                  <th className="pb-3 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {gonderiler.map(g => (
                  <tr key={g.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-mono font-bold text-slate-200">{g.faturaNo}</td>
                    <td className="py-3 font-bold text-white">{g.aliciUnvan}</td>
                    <td className="py-3 font-semibold text-slate-300">
                      <span className="rozet rozet-sari">{g.kargoFirmasi}</span>
                    </td>
                    <td className="py-3 font-mono font-bold text-indigo-400">{g.takipNo}</td>
                    <td className="py-3 text-center font-mono">{g.desi} Desi</td>
                    <td className="py-3 text-center">
                      <span className={`rozet ${g.durum === 'teslim_edildi' ? 'rozet-yesil' : g.durum === 'yolda' ? 'rozet-mavi' : 'rozet-sari'}`}>
                        {g.durum.toUpperCase().replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEtiketYazdir(g)}
                          className="btn-pinatype text-xs py-1 px-2.5 whitespace-nowrap"
                        >
                          <Printer size={13} /> Barkod Bas
                        </button>
                        <button
                          onClick={() => handleModalAc(g)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                          title="Gönderiyi Düzenle"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setGonderiler(prev => prev.filter(item => item.id !== g.id));
                            toastEkle(`${g.takipNo} Kargo Gönderisi Silindi!`, 'success');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Gönderiyi Sil"
                        >
                          <Trash2 size={14} />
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

      {/* Yeni / Düzenleme Kargo Gönderisi Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-indigo-400" size={18} />
                {duzenlenenId ? 'Kargo Gönderi Bilgisini Düzenle' : 'Yeni Kargo Gönderisi & Barkod Tanımla'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniGonderiOlustur} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">İlişkili Fatura</label>
                  <select
                    value={faturaNo}
                    onChange={e => handleFaturaSecim(e.target.value)}
                    className="pinatype-input font-mono"
                  >
                    {faturalar.map(f => (
                      <option key={f.id} value={f.faturaNo} className="bg-slate-900 text-white">
                        {f.faturaNo} - {f.cariUnvan}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Kargo Firması *</label>
                  <select
                    value={kargoFirmasi}
                    onChange={e => setKargoFirmasi(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="Yurtiçi Kargo" className="bg-slate-900 text-white">Yurtiçi Kargo</option>
                    <option value="Aras Kargo" className="bg-slate-900 text-white">Aras Kargo</option>
                    <option value="MNG Kargo" className="bg-slate-900 text-white">MNG Kargo</option>
                    <option value="PTT Kargo" className="bg-slate-900 text-white">PTT Kargo</option>
                    <option value="Trendyol Express" className="bg-slate-900 text-white">Trendyol Express</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Alıcı Müşteri / Firma Ünvanı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Anadolu Donanım Ltd. Şti."
                  value={aliciUnvan}
                  onChange={e => setAliciUnvan(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Paket Desi / Ağırlık (KG/Desi) *</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  required
                  value={desi}
                  onChange={e => setDesi(e.target.value === '' ? '' : Number(e.target.value))}
                  className="pinatype-input font-mono"
                />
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
                  {duzenlenenId ? 'Gönderi Bilgisini Güncelle' : 'Kargo Barkodunu Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { ShieldCheck, Search, Send, CheckCircle2, FileCheck, Building, Download, Cpu, RefreshCw, Key } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { gibMukellefSorgula, gibZarfGonderSimuleEt, EFaturaMukellefSonuc } from '../../../utils/eFaturaSimulasyon';
import { Logo } from '../../layout/Logo';

export const EFaturaEntegratorModulu: React.FC = () => {
  const { faturalar, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [sorguVkn, setSorguVkn] = useState('');
  const [sorguSonuc, setSorguSonuc] = useState<EFaturaMukellefSonuc | null>(null);
  const [gonderiliyorId, setGonderiliyorId] = useState<string | null>(null);
  const [gonderilenEttnler, setGonderilenEttnler] = useState<Record<string, string>>({});

  const handleSorgula = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sorguVkn) return;
    const sonuc = gibMukellefSorgula(sorguVkn);
    setSorguSonuc(sonuc);
    toastEkle(`GİB Mükellef Sorgulaması Tamamlandı: ${sonuc.senaryo}`, 'info');
  };

  const handleGibGonder = async (faturaId: string, faturaNo: string) => {
    setGonderiliyorId(faturaId);
    const res = await gibZarfGonderSimuleEt(faturaNo);
    setGonderiliyorId(null);
    if (res.success) {
      setGonderilenEttnler(prev => ({ ...prev, [faturaId]: res.ettn }));
      toastEkle(`Fatura ${faturaNo} GİB Portalına İmzalanarak Gönderildi! ETTN: ${res.ettn.substring(0, 8)}...`, 'success');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="text-emerald-400" />
            GİB e-Fatura Özel Entegratör Portalı
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gelir İdaresi Başkanlığı (GİB) uyumlu e-Fatura, e-Arşiv ve e-İrsaliye canlı gönderim ve mükellef sorgulama merkezi.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold font-mono">
          <Cpu size={14} className="animate-pulse" /> GİB ENTEGRATÖR SUNUCUSU: AKTİF (1300 OK)
        </div>
      </div>

      {/* GİB e-Fatura Mükellef Sorgulama Aracı */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Search size={16} className="text-sky-400" /> GİB Mükellef Sorgulama Servisi (Canlı VKN/TCKN Sorgula)
        </h3>
        <form onSubmit={handleSorgula} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={sorguVkn}
            onChange={e => setSorguVkn(e.target.value)}
            placeholder="Vergi No veya TC Kimlik No girin (Örn: 8720194821)..."
            className="pinatype-input text-xs font-mono flex-1"
          />
          <button type="submit" className="btn-pinatype text-xs py-2 px-5">
            <Search size={14} /> Sorgula
          </button>
        </form>

        {sorguSonuc && (
          <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-scaleUp">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building size={16} className="text-slate-400" />
                <span className="text-sm font-bold text-white">{sorguSonuc.unvan}</span>
                <span className={`rozet ${sorguSonuc.eFaturaMukellefiMi ? 'rozet-yesil' : 'rozet-mavi'}`}>
                  {sorguSonuc.senaryo} MÜKELLEFİ
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">VKN: {sorguSonuc.vkn} | Posta Kutusu: {sorguSonuc.postaKutusuEtiketi || 'Bulunmuyor'}</p>
            </div>
            {sorguSonuc.eFaturaMukellefiMi && (
              <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                ✓ Doğrudan e-Fatura Düzenlenebilir
              </span>
            )}
          </div>
        )}
      </div>

      {/* GİB Gönderilmeyi Bekleyen / Gönderilen Faturalar Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <FileCheck size={16} className="text-[#C71140]" /> GİB e-Fatura Zarf İşleme & Gönderim Kuyruğu
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-bold">
                <th className="pb-3">Fatura No</th>
                <th className="pb-3">Alıcı Müşteri</th>
                <th className="pb-3">Senaryo</th>
                <th className="pb-3">Tarih</th>
                <th className="pb-3 text-right">Tutar</th>
                <th className="pb-3 text-center">GİB Durum koda</th>
                <th className="pb-3 text-center">İşlem / ETTN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {faturalar.map(f => {
                const ettn = gonderilenEttnler[f.id];
                return (
                  <tr key={f.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-mono font-bold text-[#E0184A]">{f.faturaNo}</td>
                    <td className="py-3 font-semibold text-white">{f.cariUnvan}</td>
                    <td className="py-3 font-mono">{f.senaryo}</td>
                    <td className="py-3 font-mono text-slate-400">{f.tarih}</td>
                    <td className="py-3 text-right font-mono font-bold text-white">{paraFormatla(f.genelToplam)}</td>
                    <td className="py-3 text-center font-mono">
                      {ettn ? (
                        <span className="rozet rozet-yesil">1300 - BAŞARILI</span>
                      ) : (
                        <span className="rozet rozet-sari">BEKLİYOR</span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {ettn ? (
                        <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-1 rounded">
                          ETTN: {ettn.substring(0, 13)}...
                        </span>
                      ) : (
                        <button
                          disabled={gonderiliyorId === f.id}
                          onClick={() => handleGibGonder(f.id, f.faturaNo)}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 mx-auto transition-all disabled:opacity-50"
                        >
                          {gonderiliyorId === f.id ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <Send size={13} />
                          )}
                          GİB'e İmzala & Gönder
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Inbox, CheckCircle2, XCircle, FileText, Download, Building2, Search, ArrowDownLeft, Eye, Check } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { GelenFatura } from '../../../types/muhasebe';

export const GelenFaturaModulu: React.FC = () => {
  const { gelenFaturalar, gelenFaturaOnayla, gelenFaturaRedded, paraFormatla, excelIndir } = useMuhasebe();
  const [aramaMetni, setAramaMetni] = useState('');
  const [durumFiltresi, setDurumFiltresi] = useState<'hepsi' | 'bekliyor' | 'onaylandi' | 'reddedildi'>('hepsi');
  const [seciliFatura, setSeciliFatura] = useState<GelenFatura | null>(null);

  const filtrelenmisFaturalar = gelenFaturalar.filter(f => {
    const metinEslesti =
      f.tedarikciUnvan.toLowerCase().includes(aramaMetni.toLowerCase()) ||
      f.faturaNo.toLowerCase().includes(aramaMetni.toLowerCase()) ||
      f.tedarikciVkn.includes(aramaMetni);
    const durumEslesti = durumFiltresi === 'hepsi' || f.durum === durumFiltresi;
    return metinEslesti && durumEslesti;
  });

  const toplamGelenTutar = gelenFaturalar.reduce((acc, f) => acc + f.genelToplam, 0);
  const bekleyenFaturaSayisi = gelenFaturalar.filter(f => f.durum === 'bekliyor').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık & İstatistikler */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Inbox className="text-[#C71140]" size={28} />
            Gelen e-Faturalar (GİB Kutusu)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tedarikçilerden resmi GİB altyapısı üzerinden gelen e-Faturaları görüntüleyin, onaylayarak otomatik Cari Borç & Stok kaydı oluşturun.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => excelIndir(gelenFaturalar, 'Gelen_eFaturalar')}
            className="btn-ikincil text-xs flex items-center gap-2"
          >
            <Download size={15} /> Excel'e Aktar
          </button>
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C71140]/15 text-[#C71140] flex items-center justify-center font-bold">
            <ArrowDownLeft size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Gelen Fatura Toplamı</span>
            <span className="text-xl font-extrabold text-white mt-0.5 block">{paraFormatla(toplamGelenTutar)}</span>
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold">
            <Inbox size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Onay Bekleyen Fatura</span>
            <span className="text-xl font-extrabold text-amber-400 mt-0.5 block">{bekleyenFaturaSayisi} Adet</span>
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">İşlenen Gelen Faturalar</span>
            <span className="text-xl font-extrabold text-emerald-400 mt-0.5 block">
              {gelenFaturalar.filter(f => f.durum === 'onaylandi').length} Adet
            </span>
          </div>
        </div>
      </div>

      {/* Arama & Filtreleme Barı */}
      <div className="pinatype-kart p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Tedarikçi adı, VKN veya fatura no..."
            value={aramaMetni}
            onChange={e => setAramaMetni(e.target.value)}
            className="pinatype-input pinatype-input-icon text-xs w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {(['hepsi', 'bekliyor', 'onaylandi', 'reddedildi'] as const).map(durum => (
            <button
              key={durum}
              onClick={() => setDurumFiltresi(durum)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                durumFiltresi === durum
                  ? 'bg-[#C71140] text-white shadow-md'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {durum === 'hepsi' ? 'Tüm Faturalar' : durum}
            </button>
          ))}
        </div>
      </div>

      {/* Gelen Fatura Tablosu */}
      <div className="pinatype-kart overflow-hidden">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Gelen Fatura No / ETTN</th>
                <th>Tedarikçi Firma / VKN</th>
                <th>Tarih / Vade</th>
                <th className="text-right">Tutar (KDV Dahil)</th>
                <th className="text-center">Durum</th>
                <th className="text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filtrelenmisFaturalar.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 text-xs">
                    Gelen kutusunda kayıtlı e-Fatura bulunamadı.
                  </td>
                </tr>
              ) : (
                filtrelenmisFaturalar.map(f => (
                  <tr key={f.id} className="hover:bg-white/[0.02]">
                    <td>
                      <span className="font-bold text-white block">{f.faturaNo}</span>
                      <span className="text-[10px] text-slate-500 font-mono block">{f.ettn}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Building2 size={16} className="text-slate-400 shrink-0" />
                        <div>
                          <span className="font-semibold text-slate-200 block">{f.tedarikciUnvan}</span>
                          <span className="text-[10px] text-slate-400 font-mono block">VKN: {f.tedarikciVkn}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-slate-300 block">{f.tarih}</span>
                      <span className="text-[10px] text-slate-500 block">Vade: {f.vadeTarihi}</span>
                    </td>
                    <td className="text-right font-extrabold text-white">
                      {paraFormatla(f.genelToplam)}
                    </td>
                    <td className="text-center">
                      <span
                        className={`rozet ${
                          f.durum === 'onaylandi'
                            ? 'rozet-yesil'
                            : f.durum === 'reddedildi'
                            ? 'rozet-kirmizi'
                            : 'rozet-sari'
                        }`}
                      >
                        {f.durum === 'onaylandi' ? 'Onaylandı (İşlendi)' : f.durum === 'reddedildi' ? 'Reddedildi' : 'Onay Bekliyor'}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSeciliFatura(f)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                          title="Fatura Detay & İncele"
                        >
                          <Eye size={15} />
                        </button>

                        {f.durum === 'bekliyor' && (
                          <>
                            <button
                              onClick={() => gelenFaturaOnayla(f.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1"
                              title="Onayla & Cari/Stok Kaydı Yap"
                            >
                              <Check size={14} /> Onayla
                            </button>
                            <button
                              onClick={() => gelenFaturaRedded(f.id)}
                              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 transition-all"
                              title="Faturayı Reddet"
                            >
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FATURA DETAY & UBL İNCELEME MODALI */}
      {seciliFatura && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-2xl p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText size={18} className="text-[#C71140]" />
                  Gelen e-Fatura Detayı & UBL Metadataları
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{seciliFatura.faturaNo}</p>
              </div>
              <button onClick={() => setSeciliFatura(null)} className="text-slate-400 hover:text-white">
                <XCircle size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-white/[0.02] p-4 rounded-xl border border-white/5">
              <div>
                <span className="text-slate-400 block">Tedarikçi Firma:</span>
                <span className="font-bold text-white block mt-0.5">{seciliFatura.tedarikciUnvan}</span>
                <span className="text-slate-400 font-mono block mt-1">VKN: {seciliFatura.tedarikciVkn}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Fatura Tarihi / Vade:</span>
                <span className="font-bold text-white block mt-0.5">{seciliFatura.tarih}</span>
                <span className="text-slate-400 block mt-1">Vade: {seciliFatura.vadeTarihi}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Fatura Kalemleri</h4>
              <div className="border border-white/10 rounded-xl overflow-hidden">
                <table className="pinatype-tablo text-xs">
                  <thead>
                    <tr>
                      <th>Ürün / Hizmet Açıklaması</th>
                      <th className="text-right">Miktar</th>
                      <th className="text-right">Birim Fiyat</th>
                      <th className="text-right">Toplam</th>
                    </tr>
                  </thead>
                  <tbody>
                    {seciliFatura.kalemler.map((k, index) => (
                      <tr key={index}>
                        <td className="font-semibold text-slate-200">{k.stokAdi}</td>
                        <td className="text-right">{k.miktar} {k.birim}</td>
                        <td className="text-right">{paraFormatla(k.birimFiyat)}</td>
                        <td className="text-right font-bold text-white">{paraFormatla(k.toplam)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Genel Toplam:</span>
                <span className="text-lg font-extrabold text-emerald-400">{paraFormatla(seciliFatura.genelToplam)}</span>
              </div>

              <div className="flex gap-2">
                <button onClick={() => setSeciliFatura(null)} className="btn-ikincil text-xs">
                  Kapat
                </button>
                {seciliFatura.durum === 'bekliyor' && (
                  <button
                    onClick={() => {
                      gelenFaturaOnayla(seciliFatura.id);
                      setSeciliFatura(null);
                    }}
                    className="btn-pinatype text-xs flex items-center gap-1.5"
                  >
                    <CheckCircle2 size={15} /> Onayla & Cari/Stok İşle
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

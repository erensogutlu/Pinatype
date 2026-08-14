import React, { useState } from 'react';
import { FileCheck, Send, MessageSquare, CheckCircle2, Clock, XCircle, Plus, Download, Copy, ExternalLink, Mail } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';

export const MutabakatModulu: React.FC = () => {
  const { mutabakatlar, mutabakatEkle, mutabakatDurumGuncelle, cariHesaplar, paraFormatla, excelIndir } = useMuhasebe();
  const [modalMutabakatAcik, setModalMutabakatAcik] = useState(false);

  // Form State
  const [seciliCariId, setSeciliCariId] = useState('');
  const [donem, setDonem] = useState('2026-08');

  // WhatsApp Paylaşım Metni Modal State
  const [whatsappMetniModal, setWhatsappMetniModal] = useState<{ unvan: string; link: string; metin: string } | null>(null);

  const handleMutabakatEkle = (e: React.FormEvent) => {
    e.preventDefault();
    const cari = cariHesaplar.find(c => c.id === seciliCariId);
    if (!cari) return;

    const bakiye = Math.abs(cari.alacakBakiye - cari.borcBakiye);
    const bakiyeTipi = cari.alacakBakiye > cari.borcBakiye ? 'alacak' : cari.alacakBakiye < cari.borcBakiye ? 'borc' : 'sifir';

    mutabakatEkle({
      donem,
      cariId: cari.id,
      cariUnvan: cari.unvan,
      cariVkn: cari.vergiNoTckn,
      bakiyeTipi,
      bakiye,
      durum: 'bekliyor'
    });

    setModalMutabakatAcik(false);
    setSeciliCariId('');
  };

  const whatsappGonder = (m: typeof mutabakatlar[0]) => {
    const metin = `Sayın ${m.cariUnvan},\n\nPinatype Ön Muhasebe sistemi üzerinden ${m.donem} dönemi Cari Bakiye Mutabakatınız hazırlanmıştır.\n\nFirmamız nezdindeki bakiyeniz: ${paraFormatla(m.bakiye)} (${m.bakiyeTipi.toUpperCase()})\n\nMutabakatınızı onaylamak veya itiraz etmek için lütfen bu mesaja dönüş yapınız.`;
    const encMetin = encodeURIComponent(metin);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encMetin}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <FileCheck className="text-[#C71140]" size={28} />
            Cari Bakiye Mutabakat Yönetimi (WhatsApp / E-Posta)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Müşterileriniz ve tedarikçileriniz ile dönem sonu bakiye ve Form BA/BS mutabakat mektuplarını tek tıkla WhatsApp veya E-Posta ile paylaşın.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => excelIndir(mutabakatlar, 'Cari_Mutabakat_Listesi')}
            className="btn-ikincil text-xs flex items-center gap-2"
          >
            <Download size={15} /> Excel İndir
          </button>
          <button
            onClick={() => setModalMutabakatAcik(true)}
            className="btn-pinatype text-xs flex items-center gap-2"
          >
            <Plus size={16} /> Yeni Mutabakat Mektubu Oluştur
          </button>
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold">
            <Clock size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Onay Bekleyen Mutabakat</span>
            <span className="text-xl font-extrabold text-amber-400 mt-0.5 block">
              {mutabakatlar.filter(m => m.durum === 'bekliyor').length} Cari
            </span>
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Mutabık Kalınan</span>
            <span className="text-xl font-extrabold text-emerald-400 mt-0.5 block">
              {mutabakatlar.filter(m => m.durum === 'mutabik').length} Cari
            </span>
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center font-bold">
            <XCircle size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Farklı / İtirazlı Bakiyeler</span>
            <span className="text-xl font-extrabold text-rose-400 mt-0.5 block">
              {mutabakatlar.filter(m => m.durum === 'itirazli').length} Cari
            </span>
          </div>
        </div>
      </div>

      {/* Mutabakat Tablosu */}
      <div className="pinatype-kart overflow-hidden">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Dönem</th>
                <th>Cari Firma / VKN</th>
                <th>Bakiye Yönü</th>
                <th className="text-right">Mutabakat Bakiyesi</th>
                <th className="text-center">Durum</th>
                <th className="text-right">Hızlı İletişim & İşlem</th>
              </tr>
            </thead>
            <tbody>
              {mutabakatlar.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400 text-xs">
                    Henüz oluşturulmuş bir mutabakat mektubu yok.
                  </td>
                </tr>
              ) : (
                mutabakatlar.map(m => (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td>
                      <span className="font-bold text-white block">{m.donem}</span>
                      <span className="text-[10px] text-slate-500 block">{m.olusturmaTarihi}</span>
                    </td>
                    <td>
                      <span className="font-semibold text-slate-200 block">{m.cariUnvan}</span>
                      <span className="text-[10px] text-slate-400 font-mono block">VKN: {m.cariVkn || '-'}</span>
                    </td>
                    <td>
                      <span className={`rozet ${m.bakiyeTipi === 'alacak' ? 'rozet-yesil' : m.bakiyeTipi === 'borc' ? 'rozet-kirmizi' : 'rozet-gri'}`}>
                        {m.bakiyeTipi === 'alacak' ? 'Biz Alacaklıyız' : m.bakiyeTipi === 'borc' ? 'Biz Borçluyuz' : 'Bakiye Sıfır'}
                      </span>
                    </td>
                    <td className="text-right font-extrabold text-white">
                      {paraFormatla(m.bakiye)}
                    </td>
                    <td className="text-center">
                      <span
                        className={`rozet ${
                          m.durum === 'mutabik'
                            ? 'rozet-yesil'
                            : m.durum === 'itirazli'
                            ? 'rozet-kirmizi'
                            : 'rozet-sari'
                        }`}
                      >
                        {m.durum === 'mutabik' ? 'Mutabık Kalındı' : m.durum === 'itirazli' ? 'Bakiye İtirazı Var' : 'Yanıt Bekliyor'}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => whatsappGonder(m)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1"
                          title="WhatsApp İle Gönder"
                        >
                          <MessageSquare size={14} /> WhatsApp
                        </button>

                        {m.durum === 'bekliyor' && (
                          <>
                            <button
                              onClick={() => mutabakatDurumGuncelle(m.id, 'mutabik')}
                              className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30"
                              title="Mutabık Olarak İşaretle"
                            >
                              <CheckCircle2 size={15} />
                            </button>
                            <button
                              onClick={() => mutabakatDurumGuncelle(m.id, 'itirazli')}
                              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30"
                              title="İtirazlı Olarak İşaretle"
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

      {/* YENİ MUTABAKAT MODALI */}
      {modalMutabakatAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-md p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileCheck size={18} className="text-[#C71140]" />
                Yeni Cari Mutabakat Mektubu
              </h3>
              <button onClick={() => setModalMutabakatAcik(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleMutabakatEkle} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Cari Firma Seçiniz *</label>
                <select
                  required
                  value={seciliCariId}
                  onChange={e => setSeciliCariId(e.target.value)}
                  className="pinatype-input"
                >
                  <option value="">-- Cari Firma Seçin --</option>
                  {cariHesaplar.map(c => (
                    <option key={c.id} value={c.id}>{c.unvan} (Bakiye: {paraFormatla(Math.abs(c.alacakBakiye - c.borcBakiye))})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Mutabakat Dönemi (YIL-AY)</label>
                <input
                  type="month"
                  required
                  value={donem}
                  onChange={e => setDonem(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setModalMutabakatAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  Mutabakat Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

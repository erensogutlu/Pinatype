import React, { useState } from 'react';
import { Warehouse, Plus, ArrowRightLeft, MapPin, User, CheckCircle2, Download, Search, Package, Trash2 } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';

export const DepoModulu: React.FC = () => {
  const { depolar, depoEkle, depoSil, depoTransferleri, depoTransferEkle, stoklar, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();
  const [modalDepoAcik, setModalDepoAcik] = useState(false);
  const [modalTransferAcik, setModalTransferAcik] = useState(false);

  // Depo Ekle Form State
  const [depoKod, setDepoKod] = useState('');
  const [depoAd, setDepoAd] = useState('');
  const [sorumlu, setSorumlu] = useState('');
  const [sehir, setSehir] = useState('');
  const [adres, setAdres] = useState('');

  // Transfer Ekle Form State
  const [cikisDepoId, setCikisDepoId] = useState('');
  const [varisDepoId, setVarisDepoId] = useState('');
  const [seciliStokId, setSeciliStokId] = useState('');
  const [transferMiktar, setTransferMiktar] = useState(1);
  const [transferAciklama, setTransferAciklama] = useState('');

  const handleDepoEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depoKod || !depoAd) return;

    depoEkle({
      kod: depoKod,
      ad: depoAd,
      sorumluAdSoyad: sorumlu,
      sehir,
      adres,
      durum: 'aktif'
    });

    setModalDepoAcik(false);
    setDepoKod('');
    setDepoAd('');
    setSorumlu('');
    setSehir('');
    setAdres('');
  };

  const handleTransferEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cikisDepoId || !varisDepoId || !seciliStokId || cikisDepoId === varisDepoId) return;

    depoTransferEkle({
      cikisDepoId,
      varisDepoId,
      stokId: seciliStokId,
      miktar: Number(transferMiktar) || 1,
      aciklama: transferAciklama
    });

    setModalTransferAcik(false);
    setCikisDepoId('');
    setVarisDepoId('');
    setSeciliStokId('');
    setTransferMiktar(1);
    setTransferAciklama('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Warehouse className="text-[#C71140]" size={28} />
            Çoklu Depo & Şube Transfer Yönetimi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            İşletmenize ait tüm fiziki depoları tanımlayın, lokasyon bazlı stok hareketlerini ve depolar arası nakilleri takip edin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setModalTransferAcik(true)}
            className="btn-ikincil text-xs flex items-center gap-2"
          >
            <ArrowRightLeft size={15} /> Depo Transfer Fişi Kes
          </button>
          <button
            onClick={() => setModalDepoAcik(true)}
            className="btn-pinatype text-xs flex items-center gap-2"
          >
            <Plus size={16} /> Yeni Depo Ekle
          </button>
        </div>
      </div>

      {/* Depo Kartları Izgarası */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {depolar.map(d => (
          <div key={d.id} className="pinatype-kart p-5 space-y-4 relative overflow-hidden group">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#C71140]/15 text-[#C71140] flex items-center justify-center font-bold border border-[#C71140]/30 shrink-0">
                  <Warehouse size={22} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white group-hover:text-[#E0184A] transition-colors truncate">{d.ad}</h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#C71140]/20 text-[#E0184A] border border-[#C71140]/40 shrink-0">
                      {d.kod}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin size={12} className="text-rose-400 shrink-0" /> {d.sehir}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    depoSil(d.id);
                    toastEkle(`${d.ad} Deposu Silindi!`, 'success');
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  title="Depoyu Sil"
                >
                  <Trash2 size={15} />
                </button>
                <span className="rozet rozet-yesil shrink-0">Aktif</span>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-3 border-t border-white/10">
              <div className="flex justify-between text-slate-400">
                <span className="flex items-center gap-1.5"><User size={13} /> Depo Sorumlusu:</span>
                <span className="font-semibold text-slate-200">{d.sorumluAdSoyad || 'Atanmadı'}</span>
              </div>
              <div className="text-slate-400">
                <span className="block text-[11px] text-slate-500">Açık Adres:</span>
                <p className="text-slate-300 text-[11px] truncate mt-0.5">{d.adres || 'Adres Girilmedi'}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Depolar Arası Transfer Geçmişi Tablosu */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ArrowRightLeft size={18} className="text-amber-400" />
            Son Depo Transfer Fişleri
          </h3>
          <button
            onClick={() => excelIndir(depoTransferleri, 'Depo_Transferleri')}
            className="btn-ikincil text-xs flex items-center gap-1.5"
          >
            <Download size={14} /> Fişleri İndir
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Fiş No / Tarih</th>
                <th>Çıkış Deposu</th>
                <th>Varış Deposu</th>
                <th>Transfer Edilen Ürün</th>
                <th className="text-right">Miktar</th>
                <th>Açıklama</th>
              </tr>
            </thead>
            <tbody>
              {depoTransferleri.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400 text-xs">
                    Henüz yapılmış bir depo transfer fişi bulunmuyor.
                  </td>
                </tr>
              ) : (
                depoTransferleri.map(t => (
                  <tr key={t.id}>
                    <td>
                      <span className="font-bold text-white block">{t.fiNo}</span>
                      <span className="text-[10px] text-slate-400 block">{t.tarih}</span>
                    </td>
                    <td>
                      <span className="font-semibold text-rose-300">{t.cikisDepoAdi}</span>
                    </td>
                    <td>
                      <span className="font-semibold text-emerald-300">{t.varisDepoAdi}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Package size={15} className="text-slate-400" />
                        <span className="font-semibold text-slate-200">{t.stokAdi}</span>
                      </div>
                    </td>
                    <td className="text-right font-extrabold text-white">
                      {t.miktar} Adet
                    </td>
                    <td className="text-xs text-slate-400">
                      {t.aciklama || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* YENİ DEPO EKLEME MODALI */}
      {modalDepoAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Warehouse size={18} className="text-[#C71140]" />
                Yeni Fiziki Depo Tanımla
              </h3>
              <button onClick={() => setModalDepoAcik(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleDepoEkle} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Depo Kodu *</label>
                  <input
                    type="text"
                    required
                    placeholder="DEP-03"
                    value={depoKod}
                    onChange={e => setDepoKod(e.target.value)}
                    className="pinatype-input uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Depo / Şube Adı *</label>
                  <input
                    type="text"
                    required
                    placeholder="İzmir Bölge Depo"
                    value={depoAd}
                    onChange={e => setDepoAd(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Sorumlu Ad Soyad</label>
                  <input
                    type="text"
                    placeholder="Ahmet Yılmaz"
                    value={sorumlu}
                    onChange={e => setSorumlu(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Şehir</label>
                  <input
                    type="text"
                    placeholder="İzmir"
                    value={sehir}
                    onChange={e => setSehir(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Açık Adres</label>
                <textarea
                  rows={2}
                  placeholder="Depo açık adresi..."
                  value={adres}
                  onChange={e => setAdres(e.target.value)}
                  className="pinatype-input resize-none"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setModalDepoAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  Depoyu Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEPO TRANSFER FİŞİ MODALI */}
      {modalTransferAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ArrowRightLeft size={18} className="text-amber-400" />
                Depolar Arası Stok Transfer Fişi
              </h3>
              <button onClick={() => setModalTransferAcik(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleTransferEkle} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Çıkış Yapılacak Depo *</label>
                  <select
                    required
                    value={cikisDepoId}
                    onChange={e => setCikisDepoId(e.target.value)}
                    className="pinatype-input"
                  >
                    <option value="">-- Çıkış Deposu --</option>
                    {depolar.map(d => (
                      <option key={d.id} value={d.id}>{d.ad}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Varış Deposu *</label>
                  <select
                    required
                    value={varisDepoId}
                    onChange={e => setVarisDepoId(e.target.value)}
                    className="pinatype-input"
                  >
                    <option value="">-- Varış Deposu --</option>
                    {depolar.map(d => (
                      <option key={d.id} value={d.id}>{d.ad}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Transfer Edilecek Ürün / Malzeme *</label>
                <select
                  required
                  value={seciliStokId}
                  onChange={e => setSeciliStokId(e.target.value)}
                  className="pinatype-input"
                >
                  <option value="">-- Ürün Seçiniz --</option>
                  {stoklar.filter(s => s.tip === 'urun').map(s => (
                    <option key={s.id} value={s.id}>{s.kod} - {s.ad} (Mevcut: {s.miktar} {s.birim})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Transfer Miktarı *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={transferMiktar}
                  onChange={e => setTransferMiktar(Number(e.target.value))}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Açıklama / Not</label>
                <input
                  type="text"
                  placeholder="Örn: Anadolu şubesi acil stok sevkiyatı"
                  value={transferAciklama}
                  onChange={e => setTransferAciklama(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setModalTransferAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  Transfer Fişini İşle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

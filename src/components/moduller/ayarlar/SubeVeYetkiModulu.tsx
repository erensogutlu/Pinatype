import React, { useState, useEffect } from 'react';
import { ShieldAlert, GitBranch, History, Lock, UserCheck, Check, PlusCircle, Trash2, Edit, X, MapPin, User, Building2 } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { getAuditLogs } from '../../../utils/auditLog';
import { Sube } from '../../../types/muhasebe';

const VARSAYILAN_SUBELER: Sube[] = [
  { id: 'sub-1', kod: 'SUB-01', ad: 'Maslak Genel Merkez Şubesi', sehir: 'İstanbul', sorumlu: 'Ahmet Yılmaz', durum: 'aktif' },
  { id: 'sub-2', kod: 'SUB-02', ad: 'Kadıköy Mağaza Şubesi', sehir: 'İstanbul', sorumlu: 'Ayşe Kaya', durum: 'aktif' },
  { id: 'sub-3', kod: 'SUB-03', ad: 'İzmir Bölge Şubesi', sehir: 'İzmir', sorumlu: 'Can Polat', durum: 'aktif' }
];

export const SubeVeYetkiModulu: React.FC = () => {
  const { toastEkle } = useToast();

  const [subeler, setSubeler] = useState<Sube[]>(() => {
    const kayitli = localStorage.getItem('pinatype_subeler');
    return kayitli ? JSON.parse(kayitli) : VARSAYILAN_SUBELER;
  });

  useEffect(() => {
    localStorage.setItem('pinatype_subeler', JSON.stringify(subeler));
  }, [subeler]);

  const [izinMatrisi, setIzinMatrisi] = useState(() => {
    const kayitli = localStorage.getItem('pinatype_izin_matrisi');
    return kayitli ? JSON.parse(kayitli) : {
      faturaSilme: true,
      alisFiyatiGorme: false,
      kasaBakiyesiGorme: true,
      raporDisaAktarma: true,
      stokDuzenleme: true
    };
  });

  useEffect(() => {
    localStorage.setItem('pinatype_izin_matrisi', JSON.stringify(izinMatrisi));
  }, [izinMatrisi]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [kod, setKod] = useState(`SUB-0${subeler.length + 1}`);
  const [ad, setAd] = useState('');
  const [sehir, setSehir] = useState('İstanbul');
  const [sorumlu, setSorumlu] = useState('');
  const [durum, setDurum] = useState<'aktif' | 'pasif'>('aktif');

  const handleModalAc = (sube?: Sube) => {
    if (sube) {
      setDuzenlenenId(sube.id);
      setKod(sube.kod);
      setAd(sube.ad);
      setSehir(sube.sehir);
      setSorumlu(sube.sorumlu);
      setDurum(sube.durum);
    } else {
      setDuzenlenenId(null);
      setKod(`SUB-0${subeler.length + 1}`);
      setAd('');
      setSehir('İstanbul');
      setSorumlu('');
      setDurum('aktif');
    }
    setModalAcik(true);
  };

  const handleSubeKaydet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ad.trim()) {
      toastEkle('Lütfen şube adını giriniz.', 'error');
      return;
    }
    if (!sorumlu.trim()) {
      toastEkle('Lütfen şube sorumlusunu giriniz.', 'error');
      return;
    }

    if (duzenlenenId) {
      setSubeler(prev => prev.map(s => s.id === duzenlenenId ? {
        ...s,
        kod: kod.trim() || s.kod,
        ad: ad.trim(),
        sehir: sehir.trim(),
        sorumlu: sorumlu.trim(),
        durum
      } : s));
      toastEkle(`${ad.trim()} şubesi güncellendi.`, 'success');
    } else {
      const yeni: Sube = {
        id: `sub-${Date.now()}`,
        kod: kod.trim() || `SUB-0${subeler.length + 1}`,
        ad: ad.trim(),
        sehir: sehir.trim(),
        sorumlu: sorumlu.trim(),
        durum
      };
      setSubeler(prev => [...prev, yeni]);
      toastEkle(`${yeni.ad} başarıyla eklendi.`, 'success');
    }

    setDuzenlenenId(null);
    setModalAcik(false);
  };

  const auditLogs = getAuditLogs();

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <GitBranch className="text-emerald-400" />
            Çoklu Şube, Yetkilendirme (RBAC) & İşlem Günlüğü
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            İşletmenizdeki şubeleri tanımlayın, kullanıcı mikro yetki matrislerini ayarlayın ve sistem işlem geçmişini (Audit Trail) izleyin.
          </p>
        </div>

        <button onClick={() => handleModalAc()} className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto">
          <PlusCircle size={16} /> Yeni Şube Ekle
        </button>
      </div>

      {/* Şubeler Listesi */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <GitBranch size={16} className="text-emerald-400" /> Tanımlı Şubeler & İşyerleri ({subeler.length})
        </h3>
        {subeler.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz kayıtlı bir şube bulunmuyor.</p>
            <button onClick={() => handleModalAc()} className="btn-pinatype text-xs mx-auto">
              <PlusCircle size={15} /> İlk Şubeyi Ekle
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subeler.map(s => (
              <div key={s.id} className="p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-emerald-400">{s.kod}</span>
                  <div className="flex items-center gap-2">
                    <span className={`rozet ${s.durum === 'aktif' ? 'rozet-yesil' : 'rozet-kirmizi'}`}>
                      {s.durum.toUpperCase()}
                    </span>
                    <button
                      onClick={() => handleModalAc(s)}
                      className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"
                      title="Şubeyi Düzenle"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => {
                        setSubeler(prev => prev.filter(item => item.id !== s.id));
                        toastEkle(`${s.ad} Şubesi Silindi!`, 'success');
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                      title="Şubeyi Sil"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h4 className="text-sm font-bold text-white">{s.ad}</h4>
                <div className="text-xs text-slate-400 space-y-1">
                  <p className="flex items-center gap-1.5"><MapPin size={13} className="text-cyan-400" /> Şehir: {s.sehir}</p>
                  <p className="flex items-center gap-1.5"><User size={13} className="text-amber-400" /> Sorumlu: {s.sorumlu}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Kullanıcı Yetki Matrisi (Role-Based Access Control) */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Lock size={16} className="text-sky-400" /> Mikro Kullanıcı İzin Matrisi (RBAC)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          {[
            { key: 'faturaSilme', label: 'Fatura Silme & İptal Yetkisi' },
            { key: 'alisFiyatiGorme', label: 'Ürün Alış Fiyatlarını Görme' },
            { key: 'kasaBakiyesiGorme', label: 'Kasa / Banka Bakiyelerini Görme' },
            { key: 'raporDisaAktarma', label: 'Excel / PDF Rapor İndirme' },
            { key: 'stokDuzenleme', label: 'Stok & Fiyat Güncelleme' }
          ].map(item => (
            <label key={item.key} className="p-3 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-between cursor-pointer">
              <span className="text-slate-200 font-semibold">{item.label}</span>
              <input
                type="checkbox"
                checked={(izinMatrisi as any)[item.key]}
                onChange={e => {
                  setIzinMatrisi((prev: any) => ({ ...prev, [item.key]: e.target.checked }));
                  toastEkle('Kullanıcı izinleri güncellendi.', 'info');
                }}
                className="w-4 h-4 accent-[#E0184A]"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Sistem İşlem Logları (Audit Log) */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <History size={16} className="text-rose-400" /> Sistem İşlem Günlüğü (Audit Trail Log)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-bold">
                <th className="pb-3">Zaman</th>
                <th className="pb-3">Kullanıcı</th>
                <th className="pb-3">Rol</th>
                <th className="pb-3">İşlem</th>
                <th className="pb-3">Detay</th>
                <th className="pb-3">IP Adresi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {auditLogs.map(log => (
                <tr key={log.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 font-mono text-slate-400">{log.tarih}</td>
                  <td className="py-3 font-bold text-white">{log.kullaniciAd}</td>
                  <td className="py-3"><span className="rozet rozet-mavi">{log.rol}</span></td>
                  <td className="py-3 font-mono text-emerald-400 font-bold">{log.islemTipi}</td>
                  <td className="py-3 text-slate-300">{log.detay}</td>
                  <td className="py-3 font-mono text-slate-500">{log.ipAdres}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Yeni / Düzenleme Şube Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-emerald-400" size={18} />
                {duzenlenenId ? 'Şube Bilgilerini Düzenle' : 'Yeni Şube / İşyeri Ekle'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubeKaydet} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Şube Kodu *</label>
                  <input
                    type="text"
                    required
                    value={kod}
                    onChange={e => setKod(e.target.value)}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Şube Adı *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Bursa Nilüfer Şubesi"
                    value={ad}
                    onChange={e => setAd(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Şehir *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Bursa"
                    value={sehir}
                    onChange={e => setSehir(e.target.value)}
                    className="pinatype-input"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Şube Durumu</label>
                  <select
                    value={durum}
                    onChange={e => setDurum(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="aktif" className="bg-slate-900 text-white">Aktif</option>
                    <option value="pasif" className="bg-slate-900 text-white">Pasif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Şube Sorumlusu (Müdür) *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Mehmet Öz"
                  value={sorumlu}
                  onChange={e => setSorumlu(e.target.value)}
                  className="pinatype-input"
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
                  {duzenlenenId ? 'Şubeyi Güncelle' : 'Şubeyi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

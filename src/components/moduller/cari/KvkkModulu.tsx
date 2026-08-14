import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserX, FileCheck, CheckCircle, AlertTriangle, Lock, PlusCircle, Trash2, X, User, Calendar } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { KvkkTalebi } from '../../../types/muhasebe';

const VARSAYILAN_TALEPLER: KvkkTalebi[] = [
  {
    id: 'kvkk-1',
    cariId: 'cari-1',
    cariUnvan: 'Ahmet Yılmaz (Bireysel Müşteri)',
    vknTckn: '12345678901',
    talepTipi: 'anonimlestir',
    talepTarihi: '2026-08-10',
    durum: 'bekliyor'
  }
];

export const KvkkModulu: React.FC = () => {
  const { cariHesaplar, cariSil } = useMuhasebe();
  const { toastEkle } = useToast();

  const [talepler, setTalepler] = useState<KvkkTalebi[]>(() => {
    const kayitli = localStorage.getItem('pinatype_kvkk_talepleri');
    return kayitli ? JSON.parse(kayitli) : VARSAYILAN_TALEPLER;
  });

  useEffect(() => {
    localStorage.setItem('pinatype_kvkk_talepleri', JSON.stringify(talepler));
  }, [talepler]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [seciliCariId, setSeciliCariId] = useState(cariHesaplar[0]?.id || '');
  const [manuelUnvan, setManuelUnvan] = useState('');
  const [vknTckn, setVknTckn] = useState('');
  const [talepTipi, setTalepTipi] = useState<'anonimlestir' | 'veri_doku_sil' | 'veri_raporu_ver'>('anonimlestir');
  const [talepTarihi, setTalepTarihi] = useState(new Date().toISOString().split('T')[0]);

  const handleCariSecim = (id: string) => {
    setSeciliCariId(id);
    const cari = cariHesaplar.find(c => c.id === id);
    if (cari) {
      setManuelUnvan(cari.unvan);
      setVknTckn(cari.vergiNoTckn || '');
    }
  };

  const handleYeniTalepOlustur = (e: React.FormEvent) => {
    e.preventDefault();
    const unvan = manuelUnvan.trim() || (cariHesaplar.find(c => c.id === seciliCariId)?.unvan) || 'Kayıtlı Müşteri';
    if (!unvan) {
      toastEkle('Lütfen müşteri unvanını giriniz.', 'error');
      return;
    }

    const yeniTalep: KvkkTalebi = {
      id: `kvkk-${Date.now()}`,
      cariId: seciliCariId || 'cari-genel',
      cariUnvan: unvan,
      vknTckn: vknTckn.trim() || '11111111111',
      talepTipi,
      talepTarihi,
      durum: 'bekliyor'
    };

    setTalepler(prev => [yeniTalep, ...prev]);
    toastEkle(`"${unvan}" adına KVKK talebi kaydedildi.`, 'success');

    setManuelUnvan('');
    setVknTckn('');
    setModalAcik(false);
  };

  const handleAnonimlestir = (talep: KvkkTalebi) => {
    if (talep.cariId) {
      cariSil(talep.cariId);
    }

    setTalepler(prev => prev.map(t => t.id === talep.id ? { ...t, durum: 'tamamlandi' } : t));
    toastEkle('KVKK 6698 uyarınca Müşteri Kişisel Verileri Tamamen Anonimleştirildi ve Silindi!', 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="text-emerald-400" />
            KVKK 6698 & GDPR Uyumlu Veri Anonimleştirme ("Unutulma Hakkı")
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Müşterilerinizden gelen kişisel veri silme ve anonimleştirme taleplerini kanuna uygun olarak güvenle gerçekleştirin.
          </p>
        </div>

        <button
          onClick={() => {
            if (cariHesaplar.length > 0) {
              setSeciliCariId(cariHesaplar[0].id);
              setManuelUnvan(cariHesaplar[0].unvan);
              setVknTckn(cariHesaplar[0].vergiNoTckn || '');
            }
            setModalAcik(true);
          }}
          className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle size={16} /> Yeni KVKK Talebi Oluştur
        </button>
      </div>

      {/* Talepler Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Lock size={16} className="text-emerald-400" /> Kişisel Verileri Silme & Anonimleştirme Talepleri ({talepler.length})
        </h3>

        {talepler.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz kayıtlı bir KVKK talebi bulunmuyor.</p>
            <button
              onClick={() => setModalAcik(true)}
              className="btn-pinatype text-xs mx-auto"
            >
              <PlusCircle size={15} /> İlk Talebi Kaydet
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Cari Unvanı</th>
                  <th className="pb-3">VKN / TCKN</th>
                  <th className="pb-3 text-center">Talep Türü</th>
                  <th className="pb-3 text-center">Talep Tarihi</th>
                  <th className="pb-3 text-center">Durum</th>
                  <th className="pb-3 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {talepler.map(t => (
                  <tr key={t.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-bold text-white">{t.cariUnvan}</td>
                    <td className="py-3 font-mono text-slate-400">{t.vknTckn}</td>
                    <td className="py-3 text-center">
                      <span className="rozet rozet-sari font-mono uppercase">
                        {t.talepTipi === 'anonimlestir' ? 'ANONİMLEŞTİRME & SİLME' : t.talepTipi.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 text-center font-mono text-slate-400">{t.talepTarihi}</td>
                    <td className="py-3 text-center">
                      <span className={`rozet ${t.durum === 'tamamlandi' ? 'rozet-yesil' : 'rozet-kirmizi'}`}>
                        {t.durum.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {t.durum === 'bekliyor' ? (
                          <button
                            onClick={() => handleAnonimlestir(t)}
                            className="btn-pinatype text-xs py-1 px-3 whitespace-nowrap"
                          >
                            <UserX size={13} /> Anonimleştir & Sil
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-400 font-mono flex items-center justify-center gap-1">
                            <CheckCircle size={12} /> VERİLER SİLİNDİ
                          </span>
                        )}
                        <button
                          onClick={() => {
                            setTalepler(prev => prev.filter(item => item.id !== t.id));
                            toastEkle('KVKK Talep Kaydı Silindi.', 'success');
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Talebi Listeden Sil"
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

      {/* Yeni KVKK Talebi Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-emerald-400" size={18} />
                Yeni KVKK / GDPR Veri Silme Talebi Oluştur
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniTalepOlustur} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Kayıtlı Müşterilerden Seç</label>
                <select
                  value={seciliCariId}
                  onChange={e => handleCariSecim(e.target.value)}
                  className="pinatype-input"
                >
                  <option value="" className="bg-slate-900 text-white">-- Manuel Giriş Yap --</option>
                  {cariHesaplar.map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.unvan} ({c.vergiNoTckn || 'VKN Yok'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Müşteri / Cari Unvanı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Ahmet Yılmaz"
                  value={manuelUnvan}
                  onChange={e => setManuelUnvan(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">TCKN / VKN</label>
                  <input
                    type="text"
                    placeholder="11 Haneli TCKN veya VKN"
                    value={vknTckn}
                    onChange={e => setVknTckn(e.target.value)}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Talep Tarihi *</label>
                  <input
                    type="date"
                    required
                    value={talepTarihi}
                    onChange={e => setTalepTarihi(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Talep Türü</label>
                <select
                  value={talepTipi}
                  onChange={e => setTalepTipi(e.target.value as any)}
                  className="pinatype-input"
                >
                  <option value="anonimlestir" className="bg-slate-900 text-white">Kişisel Verileri Anonimleştirme & Silme</option>
                  <option value="veri_doku_sil" className="bg-slate-900 text-white">Tüm Belgeleri & İletişimi Sil</option>
                  <option value="veri_raporu_ver" className="bg-slate-900 text-white">Veri İşleme Raporu Sun</option>
                </select>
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
                  Talebi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

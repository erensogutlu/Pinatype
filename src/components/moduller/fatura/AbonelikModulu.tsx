import React, { useState, useEffect } from 'react';
import { Repeat, Calendar, FileText, Plus, CheckCircle, Clock, Trash2, X, PlusCircle, Building2, DollarSign, Edit } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { TekrarlayanFatura } from '../../../types/muhasebe';

const VARSAYILAN_SABLONLAR: TekrarlayanFatura[] = [
  {
    id: 'sub-101',
    sablonAdi: 'Aylık Kurumsal SaaS Yazılım Lisansı Aboneliği',
    cariId: 'cari-1',
    cariUnvan: 'Teknolojik Çözümler Ltd. Şti.',
    periyot: 'Aylık',
    tutar: 4500,
    sonrekiKesimTarihi: '2026-09-01',
    durum: 'aktif'
  },
  {
    id: 'sub-102',
    sablonAdi: 'Yıllık Sunucu & Bulut Altyapı Bakım Faturası',
    cariId: 'cari-2',
    cariUnvan: 'Global Donanım ve Tedarik A.Ş.',
    periyot: 'Yıllık',
    tutar: 36000,
    sonrekiKesimTarihi: '2026-10-15',
    durum: 'aktif'
  }
];

export const AbonelikModulu: React.FC = () => {
  const { cariHesaplar, faturaEkle, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [sablonlar, setSablonlar] = useState<TekrarlayanFatura[]>(() => {
    const kayitli = localStorage.getItem('pinatype_tekrarlayan_faturalar');
    return kayitli ? JSON.parse(kayitli) : VARSAYILAN_SABLONLAR;
  });

  useEffect(() => {
    localStorage.setItem('pinatype_tekrarlayan_faturalar', JSON.stringify(sablonlar));
  }, [sablonlar]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [sablonAdi, setSablonAdi] = useState('');
  const [cariId, setCariId] = useState(cariHesaplar[0]?.id || '');
  const [periyot, setPeriyot] = useState<'Aylık' | '3 Aylık' | '6 Aylık' | 'Yıllık'>('Aylık');
  const [tutar, setTutar] = useState<number | ''>('');
  const [sonrakiKesimTarihi, setSonrakiKesimTarihi] = useState(new Date().toISOString().split('T')[0]);

  const handleModalAc = (sablon?: TekrarlayanFatura) => {
    if (sablon) {
      setDuzenlenenId(sablon.id);
      setSablonAdi(sablon.sablonAdi);
      setCariId(sablon.cariId);
      setPeriyot(sablon.periyot);
      setTutar(sablon.tutar);
      setSonrakiKesimTarihi(sablon.sonrekiKesimTarihi);
    } else {
      setDuzenlenenId(null);
      setSablonAdi('');
      setCariId(cariHesaplar[0]?.id || '');
      setPeriyot('Aylık');
      setTutar('');
      setSonrakiKesimTarihi(new Date().toISOString().split('T')[0]);
    }
    setModalAcik(true);
  };

  const handleYeniSablonEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sablonAdi.trim()) {
      toastEkle('Lütfen şablon adını giriniz.', 'error');
      return;
    }
    if (!tutar || Number(tutar) <= 0) {
      toastEkle('Lütfen geçerli bir fatura tutarı giriniz.', 'error');
      return;
    }

    const seciliCari = cariHesaplar.find(c => c.id === cariId);

    if (duzenlenenId) {
      setSablonlar(prev => prev.map(s => s.id === duzenlenenId ? {
        ...s,
        sablonAdi: sablonAdi.trim(),
        cariId: cariId || s.cariId,
        cariUnvan: seciliCari?.unvan || s.cariUnvan,
        periyot,
        tutar: Number(tutar),
        sonrekiKesimTarihi: sonrakiKesimTarihi || s.sonrekiKesimTarihi
      } : s));
      toastEkle(`"${sablonAdi.trim()}" şablonu güncellendi.`, 'success');
    } else {
      const yeniSablon: TekrarlayanFatura = {
        id: `sub-${Date.now()}`,
        sablonAdi: sablonAdi.trim(),
        cariId: cariId || 'cari-genel',
        cariUnvan: seciliCari?.unvan || 'Genel Müşteri',
        periyot,
        tutar: Number(tutar),
        sonrekiKesimTarihi: sonrakiKesimTarihi || new Date().toISOString().split('T')[0],
        durum: 'aktif'
      };
      setSablonlar(prev => [yeniSablon, ...prev]);
      toastEkle(`"${yeniSablon.sablonAdi}" abonelik şablonu başarıyla eklendi.`, 'success');
    }

    // Formu Sıfırla
    setDuzenlenenId(null);
    setSablonAdi('');
    setTutar('');
    setModalAcik(false);
  };

  const handleSimuleTekrarlayanKes = (sablon: TekrarlayanFatura) => {
    const cari = cariHesaplar.find(c => c.id === sablon.cariId);

    faturaEkle({
      faturaNo: `SUB-${Math.floor(1000000 + Math.random() * 9000000)}`,
      faturaTipi: 'satis',
      senaryo: 'e-Arsiv',
      cariId: sablon.cariId,
      cariUnvan: cari?.unvan || sablon.cariUnvan,
      cariVergiNo: cari?.vergiNoTckn || '',
      vadeTarihi: new Date().toISOString().split('T')[0],
      kalemler: [
        {
          id: `kalem-sub-${Date.now()}`,
          stokId: 'stok-sub',
          stokKodu: 'SUB-001',
          stokAdi: sablon.sablonAdi,
          birim: 'Adet',
          miktar: 1,
          birimFiyat: sablon.tutar,
          kdvOrani: 20,
          iskontoOrani: 0,
          tevkifatOrani: 0,
          araTutar: sablon.tutar,
          iskontoTutari: 0,
          kdvTutari: sablon.tutar * 0.2,
          tevkifatTutari: 0,
          genelToplam: sablon.tutar * 1.2
        }
      ],
      notlar: `[Otomatik Abonelik Faturası - Periyot: ${sablon.periyot}]`
    });

    toastEkle(`${sablon.cariUnvan} için Otomatik Periyodik Fatura Düzenlendi!`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Repeat className="text-cyan-400" />
            Otomatik Tekrarlayan Fatura & Abonelik Otomasyonu
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Müşterileriniz için aylık veya yıllık düzenli abonelik/hizmet faturaları tanımlayın, günü geldiğinde otomatik fatura kestirin.
          </p>
        </div>

        <button
          onClick={() => handleModalAc()}
          className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle size={16} />
          Yeni Abonelik Şablonu Ekle
        </button>
      </div>

      {/* Şablonlar Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Clock size={16} className="text-cyan-400" /> Tanımlı Tekrarlayan Fatura Şablonları ({sablonlar.length})
        </h3>

        {sablonlar.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz tanımlanmış bir tekrarlayan fatura şablonu bulunmuyor.</p>
            <button
              onClick={() => handleModalAc()}
              className="btn-pinatype text-xs mx-auto"
            >
              <PlusCircle size={15} /> İlk Şablonu Oluştur
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Şablon Adı</th>
                  <th className="pb-3">Müşteri (Cari)</th>
                  <th className="pb-3 text-center">Periyot</th>
                  <th className="pb-3 text-right">Fatura Tutarı</th>
                  <th className="pb-3 text-center">Sonraki Kesim Tarihi</th>
                  <th className="pb-3 text-center">Durum</th>
                  <th className="pb-3 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sablonlar.map(s => (
                  <tr key={s.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-bold text-white">{s.sablonAdi}</td>
                    <td className="py-3 text-slate-300 font-semibold">{s.cariUnvan}</td>
                    <td className="py-3 text-center"><span className="rozet rozet-mavi">{s.periyot}</span></td>
                    <td className="py-3 text-right font-mono font-bold text-white">{paraFormatla(s.tutar)}</td>
                    <td className="py-3 text-center font-mono text-cyan-400">{s.sonrekiKesimTarihi}</td>
                    <td className="py-3 text-center"><span className="rozet rozet-yesil">{s.durum.toUpperCase()}</span></td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleSimuleTekrarlayanKes(s)}
                          className="btn-pinatype text-xs py-1 px-3 whitespace-nowrap"
                        >
                          <FileText size={13} /> Şimdi Faturayı Kes
                        </button>
                        <button
                          onClick={() => handleModalAc(s)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
                          title="Şablonu Düzenle"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => {
                            setSablonlar(prev => prev.filter(item => item.id !== s.id));
                            toastEkle(`${s.sablonAdi} Şablonu Silindi!`, 'success');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Şablonu Sil"
                        >
                          <Trash2 size={15} />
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

      {/* Yeni / Düzenleme Tekrarlayan Fatura Şablonu Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-cyan-400" size={18} />
                {duzenlenenId ? 'Tekrarlayan Fatura Şablonunu Düzenle' : 'Yeni Tekrarlayan Fatura Şablonu Tanımla'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniSablonEkle} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Şablon / Hizmet Adı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Aylık Bulut Sunucu & Yazılım Lisansı"
                  value={sablonAdi}
                  onChange={e => setSablonAdi(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Müşteri (Cari Hesap) *</label>
                  <select
                    value={cariId}
                    onChange={e => setCariId(e.target.value)}
                    className="pinatype-input"
                  >
                    {cariHesaplar.map(c => (
                      <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                        {c.unvan}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tekrarlama Periyodu *</label>
                  <select
                    value={periyot}
                    onChange={e => setPeriyot(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="Aylık" className="bg-slate-900 text-white">Aylık</option>
                    <option value="3 Aylık" className="bg-slate-900 text-white">3 Aylık (Çeyrek)</option>
                    <option value="6 Aylık" className="bg-slate-900 text-white">6 Aylık</option>
                    <option value="Yıllık" className="bg-slate-900 text-white">Yıllık</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fatura Tutarı (TL) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="0.00"
                    value={tutar}
                    onChange={e => setTutar(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sonraki Kesim Tarihi *</label>
                  <input
                    type="date"
                    required
                    value={sonrakiKesimTarihi}
                    onChange={e => setSonrakiKesimTarihi(e.target.value)}
                    className="pinatype-input"
                  />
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
                  {duzenlenenId ? 'Şablonu Güncelle' : 'Şablonu Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

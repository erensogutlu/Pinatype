import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, FileText, CheckCircle, RefreshCw, PlusCircle, Trash2, X } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { KurFarkiHesabi } from '../../../types/muhasebe';

const VARSAYILAN_KUR_FARKLARI: KurFarkiHesabi[] = [
  {
    cariId: 'cari-1',
    cariUnvan: 'Global Dış Ticaret A.Ş.',
    paraBirimi: 'USD',
    dovizBakiye: 5000,
    kayitliKur: 32.50,
    guncelKur: 38.25,
    kurFarkiTL: (38.25 - 32.50) * 5000,
    faturaTipi: 'satis'
  },
  {
    cariId: 'cari-2',
    cariUnvan: 'Avrupa Tedarik GMBH',
    paraBirimi: 'EUR',
    dovizBakiye: 3200,
    kayitliKur: 35.80,
    guncelKur: 41.50,
    kurFarkiTL: (41.50 - 35.80) * 3200,
    faturaTipi: 'satis'
  }
];

export const KurFarkiModulu: React.FC = () => {
  const { cariHesaplar, dovizKurlari, faturaEkle, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [kurFarklari, setKurFarklari] = useState<KurFarkiHesabi[]>(() => {
    const kayitli = localStorage.getItem('pinatype_kur_farklari');
    return kayitli ? JSON.parse(kayitli) : VARSAYILAN_KUR_FARKLARI;
  });

  useEffect(() => {
    localStorage.setItem('pinatype_kur_farklari', JSON.stringify(kurFarklari));
  }, [kurFarklari]);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [seciliCariId, setSeciliCariId] = useState(cariHesaplar[0]?.id || '');
  const [paraBirimi, setParaBirimi] = useState<'USD' | 'EUR' | 'GBP'>('USD');
  const [dovizBakiye, setDovizBakiye] = useState<number | ''>('');
  const [kayitliKur, setKayitliKur] = useState<number | ''>('');

  const handleYeniDegerlemeEkle = (e: React.FormEvent) => {
    e.preventDefault();
    const cari = cariHesaplar.find(c => c.id === seciliCariId);
    if (!cari) {
      toastEkle('Lütfen bir cari hesap seçiniz.', 'error');
      return;
    }
    if (!dovizBakiye || Number(dovizBakiye) <= 0) {
      toastEkle('Lütfen geçerli bir döviz bakiyesi giriniz.', 'error');
      return;
    }
    if (!kayitliKur || Number(kayitliKur) <= 0) {
      toastEkle('Lütfen faturanın kesildiği eski kayıtlı kuru giriniz.', 'error');
      return;
    }

    const bakiye = Number(dovizBakiye);
    const eskiKur = Number(kayitliKur);
    const guncel = dovizKurlari[paraBirimi] || 38.0;
    const fark = (guncel - eskiKur) * bakiye;

    const yeni: KurFarkiHesabi = {
      cariId: cari.id,
      cariUnvan: cari.unvan,
      paraBirimi,
      dovizBakiye: bakiye,
      kayitliKur: eskiKur,
      guncelKur: guncel,
      kurFarkiTL: fark,
      faturaTipi: fark >= 0 ? 'satis' : 'alis'
    };

    setKurFarklari(prev => [yeni, ...prev]);
    toastEkle(`${cari.unvan} için ${paraBirimi} kur farkı değerlemesi eklendi.`, 'success');

    setDovizBakiye('');
    setKayitliKur('');
    setModalAcik(false);
  };

  const handleKurFarkiFaturasiKes = (kf: KurFarkiHesabi) => {
    const tutar = Math.abs(kf.kurFarkiTL);
    const cari = cariHesaplar.find(c => c.id === kf.cariId);

    faturaEkle({
      faturaNo: `KF-${Math.floor(1000000 + Math.random() * 9000000)}`,
      faturaTipi: kf.faturaTipi,
      senaryo: 'e-Fatura',
      cariId: kf.cariId,
      cariUnvan: cari?.unvan || kf.cariUnvan,
      cariVergiNo: cari?.vergiNoTckn || '',
      vadeTarihi: new Date().toISOString().split('T')[0],
      kalemler: [
        {
          id: `kalem-kf-${Date.now()}`,
          stokId: 'stok-kf',
          stokKodu: 'KF-001',
          stokAdi: `Kur Farkı Hesap Değerlemesi (${kf.paraBirimi} Kayıtlı: ${kf.kayitliKur} / Güncel: ${kf.guncelKur})`,
          birim: 'Adet',
          miktar: 1,
          birimFiyat: tutar,
          kdvOrani: 20,
          iskontoOrani: 0,
          tevkifatOrani: 0,
          araTutar: tutar,
          iskontoTutari: 0,
          kdvTutari: tutar * 0.2,
          tevkifatTutari: 0,
          genelToplam: tutar * 1.2
        }
      ],
      notlar: `[${kf.paraBirimi} Döviz Revalüasyonu Kur Farkı Faturası]`
    });

    setKurFarklari(prev => prev.filter(item => item.cariId !== kf.cariId));
    toastEkle(`${kf.cariUnvan} için ${paraFormatla(tutar)} tutarında Kur Farkı Faturası Kesildi.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <DollarSign className="text-emerald-400" />
            Çoklu Para Birimi & Kur Farkı Faturası Revalüasyonu
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dövizli (USD/EUR/GBP) cari hesapların TCMB canlı kurlarına göre kur değerlemesini yapın ve tek tıkla Kur Farkı Faturası düzenleyin.
          </p>
        </div>

        <button
          onClick={() => {
            if (cariHesaplar.length > 0) setSeciliCariId(cariHesaplar[0].id);
            setModalAcik(true);
          }}
          className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle size={16} /> Manuel Değerleme Hesabı Ekle
        </button>
      </div>

      {/* Kur Değerleme Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <TrendingUp size={16} className="text-emerald-400" /> Dönem Sonu Kur Farkı Hesabı ({kurFarklari.length})
        </h3>

        {kurFarklari.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 bg-white/5 rounded-xl space-y-3">
            <p>Tüm dövizli carilerin kur farkı faturaları düzenlendi.</p>
            <button onClick={() => setModalAcik(true)} className="btn-pinatype text-xs mx-auto">
              <PlusCircle size={15} /> Yeni Değerleme Tanımla
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Cari Unvanı</th>
                  <th className="pb-3 text-center">Para Birimi</th>
                  <th className="pb-3 text-right">Döviz Bakiye</th>
                  <th className="pb-3 text-right">Kayıtlı Kur</th>
                  <th className="pb-3 text-right">GÜNCEL TCMB KURU</th>
                  <th className="pb-3 text-right">Kur Farkı Tutarı (TL)</th>
                  <th className="pb-3 text-center">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {kurFarklari.map((kf, i) => (
                  <tr key={i} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-bold text-white">{kf.cariUnvan}</td>
                    <td className="py-3 text-center font-mono"><span className="rozet rozet-mavi">{kf.paraBirimi}</span></td>
                    <td className="py-3 text-right font-mono font-bold text-slate-200">{kf.dovizBakiye.toLocaleString()} {kf.paraBirimi}</td>
                    <td className="py-3 text-right font-mono text-slate-400">₺{kf.kayitliKur.toFixed(2)}</td>
                    <td className="py-3 text-right font-mono font-bold text-emerald-400">₺{kf.guncelKur.toFixed(2)}</td>
                    <td className="py-3 text-right font-mono font-extrabold text-base text-white">
                      {paraFormatla(Math.abs(kf.kurFarkiTL))}
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleKurFarkiFaturasiKes(kf)}
                          className="btn-pinatype text-xs py-1 px-3 whitespace-nowrap"
                        >
                          <FileText size={13} /> Fatura Kes
                        </button>
                        <button
                          onClick={() => {
                            setKurFarklari(prev => prev.filter((_, idx) => idx !== i));
                            toastEkle('Kur Farkı Değerleme Kaydı Silindi.', 'success');
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Değerlemeyi Sil"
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

      {/* Yeni Manuel Değerleme Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-emerald-400" size={18} />
                Yeni Dövizli Kur Farkı Değerlemesi Ekle
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleYeniDegerlemeEkle} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cari Hesap Seçin *</label>
                <select
                  value={seciliCariId}
                  onChange={e => setSeciliCariId(e.target.value)}
                  className="pinatype-input"
                >
                  {cariHesaplar.map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.unvan} ({c.tip === 'musteri' ? 'Müşteri' : 'Tedarikçi'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Döviz Cinsi</label>
                  <select
                    value={paraBirimi}
                    onChange={e => setParaBirimi(e.target.value as any)}
                    className="pinatype-input font-bold"
                  >
                    <option value="USD" className="bg-slate-900 text-white">USD ($)</option>
                    <option value="EUR" className="bg-slate-900 text-white">EUR (€)</option>
                    <option value="GBP" className="bg-slate-900 text-white">GBP (£)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Döviz Bakiyesi *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="0.00"
                    value={dovizBakiye}
                    onChange={e => setDovizBakiye(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fatura Kuru *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="Örn: 32.50"
                    value={kayitliKur}
                    onChange={e => setKayitliKur(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-white/5 text-slate-400 text-xs">
                <span className="block font-semibold text-slate-200">TCMB Güncel Değerleme Kuru:</span>
                <span className="font-mono text-emerald-400 font-bold">1 {paraBirimi} = {dovizKurlari[paraBirimi] || 38.0} TL</span>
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
                  Değerlemeyi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

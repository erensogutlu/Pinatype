import React, { useState } from 'react';
import { Truck, PlusCircle, Search, FileSpreadsheet, X, CheckCircle, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { IrsaliyeDurum } from '../../../types/muhasebe';

export const IrsaliyeModulu: React.FC = () => {
  const { irsaliyeler, irsaliyeEkle, irsaliyeSil, irsaliyeFaturayaDonustur, cariHesaplar, stoklar, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [aramaMetni, setAramaMetni] = useState('');
  const [modalAcik, setModalAcik] = useState(false);

  // Sayfalama State
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Form State
  const [cariId, setCariId] = useState('');
  const [sevkTarihi, setSevkTarihi] = useState('');
  const [plakaNo, setPlakaNo] = useState('');
  const [soforAdSoyad, setSoforAdSoyad] = useState('');
  const [teslimatAdresi, setTeslimatAdresi] = useState('');
  const [seciliStokId, setSeciliStokId] = useState('');
  const [miktar, setMiktar] = useState('1');
  const [notlar, setNotlar] = useState('');

  const filtrelenmisIrsaliyeler = irsaliyeler.filter(i =>
    i.irsaliyeNo.toLowerCase().includes(aramaMetni.toLowerCase()) ||
    i.cariUnvan.toLowerCase().includes(aramaMetni.toLowerCase()) ||
    i.plakaNo.toLowerCase().includes(aramaMetni.toLowerCase())
  );

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisIrsaliyeler.length / satirSayisi));
  const mevcutSayfaIrsaliyeler = filtrelenmisIrsaliyeler.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cariId || !seciliStokId || !plakaNo) return;

    const cari = cariHesaplar.find(c => c.id === cariId);
    const stok = stoklar.find(s => s.id === seciliStokId);
    if (!cari || !stok) return;

    irsaliyeEkle({
      cariId,
      cariUnvan: cari.unvan,
      sevkTarihi: sevkTarihi || new Date().toISOString().split('T')[0],
      plakaNo,
      soforAdSoyad: soforAdSoyad || 'Sürücü',
      teslimatAdresi: teslimatAdresi || cari.adres,
      durum: 'yolda',
      kalemler: [
        {
          id: `ik-${Date.now()}`,
          stokId: stok.id,
          stokAdi: stok.ad,
          birim: stok.birim,
          miktar: parseFloat(miktar) || 1
        }
      ],
      notlar
    });

    toastEkle('e-İrsaliye ve sevkiyat belgesi kesildi.', 'success');
    setModalAcik(false);
    setCariId('');
    setPlakaNo('');
    setSoforAdSoyad('');
    setTeslimatAdresi('');
    setNotlar('');
  };

  const handleFaturayaDonustur = (id: string, irsaliyeNo: string) => {
    irsaliyeFaturayaDonustur(id);
    toastEkle(`${irsaliyeNo} nolu irsaliye resmi faturaya aktarıldı.`, 'success');
  };

  const handleExcelAktar = () => {
    const aktarilacak = filtrelenmisIrsaliyeler.map(i => ({
      'İrsaliye No': i.irsaliyeNo,
      'Cari Unvanı': i.cariUnvan,
      'Sevk Tarihi': i.sevkTarihi,
      'Plaka No': i.plakaNo,
      'Şoför': i.soforAdSoyad,
      'Teslimat Adresi': i.teslimatAdresi,
      'Durum': i.durum.toUpperCase()
    }));
    excelIndir(aktarilacak, 'e_Irsaliye_Sevkiyat_Listesi');
    toastEkle('Sevkiyat irsaliyeleri Excel dosyası olarak indirildi.', 'success');
  };

  const durumRozetGetir = (durum: IrsaliyeDurum) => {
    switch (durum) {
      case 'hazirlaniyor':
        return <span className="rozet rozet-mavi">Hazırlanıyor</span>;
      case 'yolda':
        return <span className="rozet rozet-sari">Sevk Edildi / Yolda</span>;
      case 'teslim_edildi':
        return <span className="rozet rozet-yesil">Teslim Edildi</span>;
      case 'faturaya_donusturuldu':
        return <span className="rozet rozet-yesil">Faturaya Dönüştürüldü</span>;
      case 'iptal':
        return <span className="rozet rozet-kirmizi">İptal Edildi</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık & Butonlar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Truck className="text-[#C71140]" />
            e-İrsaliye Sevkiyat Yönetimi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ürün sevk irsaliyelerini düzenleyin, araç/şoför teslimat takibi yapın ve tek tıkla irsaliyeli faturaya aktarın.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleExcelAktar} className="btn-ikincil text-xs py-2.5 px-4">
            <FileSpreadsheet size={16} className="text-emerald-400" />
            Excel'e Aktar
          </button>
          <button onClick={() => setModalAcik(true)} className="btn-pinatype text-xs py-2.5 px-4">
            <PlusCircle size={16} />
            Yeni e-İrsaliye Kes
          </button>
        </div>
      </div>

      {/* Arama Barı */}
      <div className="pinatype-kart p-4 flex items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
          <input
            type="text"
            value={aramaMetni}
            onChange={e => { setAramaMetni(e.target.value); setSayfa(1); }}
            placeholder="İrsaliye No, cari veya plaka ara..."
            className="pinatype-input pinatype-input-icon text-xs"
          />
        </div>
      </div>

      {/* İrsaliye Tablosu */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>İrsaliye No</th>
                <th>Alıcı Cari Unvanı</th>
                <th>Sevk Tarihi</th>
                <th>Araç Plaka & Şoför</th>
                <th>Teslimat Adresi</th>
                <th>Durum</th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaIrsaliyeler.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400 text-sm">
                    Kayıtlı e-İrsaliye veya sevkiyat belgesi bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaIrsaliyeler.map(i => (
                  <tr key={i.id}>
                    <td className="font-mono font-bold text-[#E0184A] whitespace-nowrap">{i.irsaliyeNo}</td>
                    <td className="font-bold text-slate-100">{i.cariUnvan}</td>
                    <td className="text-slate-300 text-xs font-mono whitespace-nowrap">{i.sevkTarihi}</td>
                    <td className="whitespace-nowrap">
                      <span className="font-bold text-white font-mono block whitespace-nowrap">{i.plakaNo}</span>
                      <span className="text-[11px] text-slate-400 block whitespace-nowrap">{i.soforAdSoyad}</span>
                    </td>
                    <td className="text-xs text-slate-300 max-w-xs truncate">{i.teslimatAdresi}</td>
                    <td className="whitespace-nowrap">{durumRozetGetir(i.durum)}</td>
                    <td className="whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            irsaliyeSil(i.id);
                            toastEkle(`${i.irsaliyeNo} Numaralı İrsaliye Silindi!`, 'success');
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="İrsaliye Sil"
                        >
                          <Trash2 size={15} />
                        </button>
                        {i.durum !== 'faturaya_donusturuldu' && (
                          <button
                            onClick={() => handleFaturayaDonustur(i.id, i.irsaliyeNo)}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md"
                          >
                            İrsaliyeli Faturaya Dönüştür
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Sayfalama Barı */}
        {toplamSayfa > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400 select-none">
            <span>
              Toplam {filtrelenmisIrsaliyeler.length} irsaliyeden {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisIrsaliyeler.length)} arası gösteriliyor.
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={sayfa === 1}
                onClick={() => setSayfa(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-mono font-bold text-white px-2 py-1 bg-white/10 rounded-md">
                {sayfa} / {toplamSayfa}
              </span>
              <button
                disabled={sayfa === toplamSayfa}
                onClick={() => setSayfa(p => Math.min(toplamSayfa, p + 1))}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Yeni e-İrsaliye Oluşturma Modalı */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-6 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Truck size={20} className="text-[#C71140]" />
                Yeni Sevk e-İrsaliyesi Kes
              </h2>
              <button onClick={() => setModalAcik(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Alıcı Müşteri (Cari)</label>
                <select
                  required
                  value={cariId}
                  onChange={e => setCariId(e.target.value)}
                  className="pinatype-select text-xs"
                >
                  <option value="">-- Müşteri Seçiniz --</option>
                  {cariHesaplar.map(c => (
                    <option key={c.id} value={c.id}>{c.unvan}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Sevk Edilen Ürün</label>
                  <select
                    required
                    value={seciliStokId}
                    onChange={e => setSeciliStokId(e.target.value)}
                    className="pinatype-select text-xs"
                  >
                    <option value="">-- Ürün Seçiniz --</option>
                    {stoklar.filter(s => s.tip === 'urun').map(s => (
                      <option key={s.id} value={s.id}>{s.ad} (Mevcut: {s.miktar})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Sevk Miktarı</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={miktar}
                    onChange={e => setMiktar(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Araç Plaka No *</label>
                  <input
                    type="text"
                    required
                    placeholder="34 ABC 123"
                    value={plakaNo}
                    onChange={e => setPlakaNo(e.target.value)}
                    className="pinatype-input text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Sürücü Ad Soyad</label>
                  <input
                    type="text"
                    placeholder="Şoför adı"
                    value={soforAdSoyad}
                    onChange={e => setSoforAdSoyad(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Teslimat Adresi</label>
                <textarea
                  rows={2}
                  placeholder="Ürünlerin teslim edileceği depo/fabrika adresi..."
                  value={teslimatAdresi}
                  onChange={e => setTeslimatAdresi(e.target.value)}
                  className="pinatype-input text-xs resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle size={15} /> İrsaliyeyi Kes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

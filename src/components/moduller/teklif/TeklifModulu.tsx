import React, { useState } from 'react';
import { FileText, PlusCircle, Search, FileSpreadsheet, X, CheckCircle, ChevronLeft, ChevronRight, Printer, Trash2 } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { TeklifDurum } from '../../../types/muhasebe';
import { teklifPdfYazdir } from '../../../utils/pdfYazdir';

export const TeklifModulu: React.FC = () => {
  const { teklifler, teklifEkle, teklifSil, teklifFaturayaDonustur, cariHesaplar, stoklar, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();

  const [aramaMetni, setAramaMetni] = useState('');
  const [modalAcik, setModalAcik] = useState(false);

  // Sayfalama State
  const [sayfa, setSayfa] = useState(1);
  const satirSayisi = 10;

  // Form State
  const [cariId, setCariId] = useState('');
  const [gecerlilikTarihi, setGecerlilikTarihi] = useState('');
  const [seciliStokId, setSeciliStokId] = useState('');
  const [miktar, setMiktar] = useState('1');
  const [notlar, setNotlar] = useState('');

  const filtrelenmisTeklifler = teklifler.filter(t =>
    t.teklifNo.toLowerCase().includes(aramaMetni.toLowerCase()) ||
    t.cariUnvan.toLowerCase().includes(aramaMetni.toLowerCase())
  );

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisTeklifler.length / satirSayisi));
  const mevcutSayfaTeklifler = filtrelenmisTeklifler.slice((sayfa - 1) * satirSayisi, sayfa * satirSayisi);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cariId || !seciliStokId) return;

    const cari = cariHesaplar.find(c => c.id === cariId);
    const stok = stoklar.find(s => s.id === seciliStokId);
    if (!cari || !stok) return;

    const kMiktar = parseFloat(miktar) || 1;
    const kAraTutar = kMiktar * stok.satisFiyati;
    const kKdv = (kAraTutar * stok.kdvOrani) / 100;
    const kToplam = kAraTutar + kKdv;

    const kalem = {
      id: `tk-${Date.now()}`,
      stokId: stok.id,
      stokKodu: stok.kod,
      stokAdi: stok.ad,
      birim: stok.birim,
      miktar: kMiktar,
      birimFiyat: stok.satisFiyati,
      kdvOrani: stok.kdvOrani,
      iskontoOrani: 0,
      tevkifatOrani: 0,
      araTutar: kAraTutar,
      iskontoTutari: 0,
      kdvTutari: kKdv,
      tevkifatTutari: 0,
      genelToplam: kToplam
    };

    teklifEkle({
      cariId,
      cariUnvan: cari.unvan,
      tarih: new Date().toISOString().split('T')[0],
      gecerlilikTarihi: gecerlilikTarihi || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      kalemler: [kalem],
      araTutar: kAraTutar,
      toplamKdv: kKdv,
      genelToplam: kToplam,
      durum: 'gonderildi',
      notlar
    });

    toastEkle('Satış teklifi (proforma) başarıyla oluşturuldu.', 'success');
    setModalAcik(false);
    setCariId('');
    setSeciliStokId('');
    setNotlar('');
  };

  const handleFaturayaDonustur = (id: string, teklifNo: string) => {
    teklifFaturayaDonustur(id);
    toastEkle(`${teklifNo} nolu teklif faturaya dönüştürüldü.`, 'success');
  };

  const handleExcelAktar = () => {
    const aktarilacak = filtrelenmisTeklifler.map(t => ({
      'Teklif No': t.teklifNo,
      'Cari Unvanı': t.cariUnvan,
      'Teklif Tarihi': t.tarih,
      'Geçerlilik Tarihi': t.gecerlilikTarihi,
      'Ara Tutar (TL)': t.araTutar,
      'KDV (TL)': t.toplamKdv,
      'Genel Toplam (TL)': t.genelToplam,
      'Durum': t.durum.toUpperCase()
    }));
    excelIndir(aktarilacak, 'Teklifler_ve_Siparisler');
    toastEkle('Teklifler Excel dosyası olarak indirildi.', 'success');
  };

  const durumRozetGetir = (durum: TeklifDurum) => {
    switch (durum) {
      case 'taslak':
        return <span className="rozet rozet-mavi">Taslak</span>;
      case 'gonderildi':
        return <span className="rozet rozet-sari">Gönderildi</span>;
      case 'onaylandi':
        return <span className="rozet rozet-yesil">Müşteri Onayladı</span>;
      case 'faturaya_donusturuldu':
        return <span className="rozet rozet-yesil">Faturaya Dönüştürüldü</span>;
      case 'reddedildi':
        return <span className="rozet rozet-kirmizi">Reddedildi</span>;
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
            <FileText className="text-[#C71140]" />
            Teklif ve Sipariş Yönetimi (Proforma)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Müşterilerinize özel satış teklifleri hazırlayın ve onaylanan teklifleri tek tıkla resmi faturaya dönüştürün.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleExcelAktar} className="btn-ikincil text-xs py-2.5 px-4">
            <FileSpreadsheet size={16} className="text-emerald-400" />
            Excel'e Aktar
          </button>
          <button onClick={() => setModalAcik(true)} className="btn-pinatype text-xs py-2.5 px-4">
            <PlusCircle size={16} />
            Yeni Teklif Oluştur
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
            placeholder="Teklif No veya Cari Unvan ara..."
            className="pinatype-input pinatype-input-icon text-xs"
          />
        </div>
      </div>

      {/* Teklif Tablosu */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Teklif No</th>
                <th>Cari Unvanı</th>
                <th>Teklif Tarihi</th>
                <th>Geçerlilik Tarihi</th>
                <th>Durum</th>
                <th className="text-right">Genel Toplam</th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {mevcutSayfaTeklifler.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400 text-sm">
                    Kayıtlı satış teklifi veya proforma bulunamadı.
                  </td>
                </tr>
              ) : (
                mevcutSayfaTeklifler.map(t => (
                  <tr key={t.id}>
                    <td className="font-mono font-bold text-[#E0184A] whitespace-nowrap">{t.teklifNo}</td>
                    <td className="font-bold text-slate-100">{t.cariUnvan}</td>
                    <td className="text-slate-300 text-xs font-mono whitespace-nowrap">{t.tarih}</td>
                    <td className="text-slate-300 text-xs font-mono whitespace-nowrap">{t.gecerlilikTarihi}</td>
                    <td className="whitespace-nowrap">{durumRozetGetir(t.durum)}</td>
                    <td className="text-right font-extrabold text-white text-base whitespace-nowrap">
                      {paraFormatla(t.genelToplam)}
                    </td>
                    <td className="whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            teklifPdfYazdir(t);
                            toastEkle('Teklif PDF yazdırma penceresi açıldı.', 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-all"
                          title="Teklif PDF Yazdır"
                        >
                          <Printer size={14} /> PDF
                        </button>
                        <button
                          onClick={() => {
                            teklifSil(t.id);
                            toastEkle(`${t.teklifNo} Numaralı Teklif Silindi!`, 'success');
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Teklif Sil"
                        >
                          <Trash2 size={15} />
                        </button>
                        {t.durum !== 'faturaya_donusturuldu' && (
                          <button
                            onClick={() => handleFaturayaDonustur(t.id, t.teklifNo)}
                            className="px-3 py-1 rounded-lg bg-[#C71140] hover:bg-[#E0184A] text-white text-xs font-bold transition-all shadow-md"
                          >
                            Faturaya Dönüştür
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
              Toplam {filtrelenmisTeklifler.length} tekliften {((sayfa - 1) * satirSayisi) + 1} - {Math.min(sayfa * satirSayisi, filtrelenmisTeklifler.length)} arası gösteriliyor.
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

      {/* Yeni Teklif Oluşturma Modalı */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-6 animate-scaleUp max-h-[90vh] overflow-y-auto border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText size={20} className="text-[#C71140]" />
                Yeni Satış Teklifi (Proforma Fatura)
              </h2>
              <button onClick={() => setModalAcik(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Müşteri (Cari Hesap)</label>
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

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Teklif Edilen Ürün / Hizmet</label>
                <select
                  required
                  value={seciliStokId}
                  onChange={e => setSeciliStokId(e.target.value)}
                  className="pinatype-select text-xs"
                >
                  <option value="">-- Ürün veya Hizmet Seçiniz --</option>
                  {stoklar.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.ad} ({paraFormatla(s.satisFiyati)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Miktar</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={miktar}
                    onChange={e => setMiktar(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Geçerlilik Tarihi</label>
                  <input
                    type="date"
                    value={gecerlilikTarihi}
                    onChange={e => setGecerlilikTarihi(e.target.value)}
                    className="pinatype-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notlar & Özel Şartlar</label>
                <textarea
                  rows={2}
                  placeholder="Teklif geçerlilik süresi ve ödeme koşulları..."
                  value={notlar}
                  onChange={e => setNotlar(e.target.value)}
                  className="pinatype-input text-xs resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  <CheckCircle size={15} /> Teklifi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

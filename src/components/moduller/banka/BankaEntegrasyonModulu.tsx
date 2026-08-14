import React, { useState, useEffect } from 'react';
import { Landmark, ArrowDownLeft, ArrowUpRight, CheckCircle2, Link2, Copy, Send, RefreshCw, CreditCard, ExternalLink, PlusCircle, Trash2, X } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { demoEkstreUret, odemeLinkiUret, DemoBankaEkstre } from '../../../utils/bankaSimulasyon';

export const BankaEntegrasyonModulu: React.FC = () => {
  const { kasaBankaHesaplari, kasaIslemiEkle, paraFormatla, cariHesaplar } = useMuhasebe();
  const { toastEkle } = useToast();

  const [ekstreler, setEkstreler] = useState<DemoBankaEkstre[]>(() => {
    const kayitli = localStorage.getItem('pinatype_banka_ekstreleri');
    return kayitli ? JSON.parse(kayitli) : demoEkstreUret();
  });

  useEffect(() => {
    localStorage.setItem('pinatype_banka_ekstreleri', JSON.stringify(ekstreler));
  }, [ekstreler]);

  const [odemeModalAcik, setOdemeModalAcik] = useState(false);
  const [seciliCariId, setSeciliCariId] = useState('');
  const [odemeTutari, setOdemeTutari] = useState('');
  const [olusturulanLink, setOlusturulanLink] = useState('');

  // Manuel Ekstre Modal State
  const [ekstreModalAcik, setEkstreModalAcik] = useState(false);
  const [bankaAdi, setBankaAdi] = useState<'Garanti BBVA' | 'İş Bankası' | 'Akbank' | 'Yapı Kredi'>('Garanti BBVA');
  const [gonderenAlan, setGonderenAlan] = useState('');
  const [tutar, setTutar] = useState<number | ''>('');
  const [islemTipi, setIslemTipi] = useState<'gelir' | 'gider'>('gelir');
  const [aciklama, setAciklama] = useState('');

  const handleEkstreAktar = (ekstre: DemoBankaEkstre) => {
    const bankaHesabi = kasaBankaHesaplari.find(h => h.tur === 'vadesiz_banka') || kasaBankaHesaplari[0];
    if (!bankaHesabi) {
      toastEkle('Lütfen önce bir vadesiz banka hesabı tanımlayınız.', 'error');
      return;
    }

    kasaIslemiEkle({
      hesapId: bankaHesabi.id,
      islemTipi: ekstre.islemTipi,
      kategori: 'Açık Bankacılık Otomatik Senkronizasyon',
      tutar: ekstre.tutar,
      aciklama: `[MT940 ${ekstre.bankaAdi}] ${ekstre.gonderenAlan}: ${ekstre.aciklama}`,
      evrakNo: `EFT-${Date.now()}`
    });

    setEkstreler(prev => prev.filter(e => e.id !== ekstre.id));
    toastEkle(`${ekstre.bankaAdi} ${paraFormatla(ekstre.tutar)} bakiyesi vadesiz banka hesabınıza aktarıldı.`, 'success');
  };

  const handleManuelEkstreEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gonderenAlan.trim()) {
      toastEkle('Lütfen gönderen / alıcı unvanını giriniz.', 'error');
      return;
    }
    if (!tutar || Number(tutar) <= 0) {
      toastEkle('Lütfen geçerli bir tutar giriniz.', 'error');
      return;
    }

    const yeni: DemoBankaEkstre = {
      id: `mt940-${Date.now()}`,
      bankaAdi,
      iban: 'TR33 0006 2000 0000 1234 5678 90',
      gonderenAlan: gonderenAlan.trim(),
      tutar: Number(tutar),
      islemTipi,
      islemTarihi: new Date().toISOString().split('T')[0],
      durum: 'bekliyor',
      aciklama: aciklama.trim() || (islemTipi === 'gelir' ? 'Gelen Havale / EFT' : 'Giden Havale / EFT')
    };

    setEkstreler(prev => [yeni, ...prev]);
    toastEkle(`${bankaAdi} için ekstre hareketi eklendi.`, 'success');

    setGonderenAlan('');
    setTutar('');
    setAciklama('');
    setEkstreModalAcik(false);
  };

  const handleLinkOlustur = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seciliCariId || !odemeTutari) return;

    const cari = cariHesaplar.find(c => c.id === seciliCariId);
    if (!cari) return;

    const link = odemeLinkiUret(cari.unvan, Number(odemeTutari));
    setOlusturulanLink(link);
    toastEkle('Ödeme Linki Başarıyla Oluşturuldu.', 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Landmark className="text-sky-400" />
            Canlı Açık Bankacılık & Tahsilat Linki
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Garanti, İş Bankası, Akbank ve Yapı Kredi banka hareketlerini otomatik çekin ve müşterilerinize SMS/E-posta ile ödeme linki gönderin.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button onClick={() => setEkstreModalAcik(true)} className="btn-ikincil text-xs py-2 px-3.5 flex items-center gap-1.5">
            <PlusCircle size={15} /> Manuel Ekstre / EFT Hareketi Ekle
          </button>
          <button onClick={() => setOdemeModalAcik(true)} className="btn-pinatype text-xs py-2.5 px-4 flex items-center gap-1.5">
            <Link2 size={16} /> Online Ödeme Linki Gönder
          </button>
        </div>
      </div>

      {/* Canlı Banka Ekstre Akışı (MT940 / CAMT.053) */}
      <div className="pinatype-kart p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <RefreshCw size={16} className="text-emerald-400" /> Otomatik Banka Ekstre Hareketleri (MT940 Canlı Akış) ({ekstreler.length})
          </h3>
          <button onClick={() => setEkstreler(demoEkstreUret())} className="btn-ikincil text-xs py-1 px-3">
            <RefreshCw size={12} /> Varsayılanları Yükle
          </button>
        </div>

        {ekstreler.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 bg-white/5 rounded-xl border border-white/5">
            İşlenmemiş yeni banka ekstresi bulunmuyor. Tüm banka hareketleri kasaya aktarıldı.
          </div>
        ) : (
          <div className="space-y-3">
            {ekstreler.map(ekstre => (
              <div key={ekstre.id} className="p-4 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-white/20 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${ekstre.islemTipi === 'gelir' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    {ekstre.islemTipi === 'gelir' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{ekstre.gonderenAlan}</span>
                      <span className="rozet rozet-mavi">{ekstre.bankaAdi}</span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">{ekstre.aciklama} | {ekstre.iban}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <span className={`text-base font-extrabold font-mono ${ekstre.islemTipi === 'gelir' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {ekstre.islemTipi === 'gelir' ? '+' : '-'}{paraFormatla(ekstre.tutar)}
                  </span>
                  <button
                    onClick={() => handleEkstreAktar(ekstre)}
                    className="btn-pinatype text-xs py-1.5 px-3 whitespace-nowrap"
                  >
                    <CheckCircle2 size={14} /> Kasaya Aktar
                  </button>
                  <button
                    onClick={() => {
                      setEkstreler(prev => prev.filter(e => e.id !== ekstre.id));
                      toastEkle('Ekstre Hareketi Silindi.', 'success');
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    title="Ekstre Hareketini Sil"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manuel Ekstre Hareketi Ekle Modalı */}
      {ekstreModalAcik && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart w-full max-w-md p-6 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-sky-400" size={18} /> Manuel Banka Ekstresi / EFT Ekle
              </h3>
              <button onClick={() => setEkstreModalAcik(false)} className="p-1 text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleManuelEkstreEkle} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Banka Seçin</label>
                  <select
                    value={bankaAdi}
                    onChange={e => setBankaAdi(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="Garanti BBVA" className="bg-slate-900 text-white">Garanti BBVA</option>
                    <option value="İş Bankası" className="bg-slate-900 text-white">İş Bankası</option>
                    <option value="Akbank" className="bg-slate-900 text-white">Akbank</option>
                    <option value="Yapı Kredi" className="bg-slate-900 text-white">Yapı Kredi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">İşlem Yönü</label>
                  <select
                    value={islemTipi}
                    onChange={e => setIslemTipi(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="gelir" className="bg-slate-900 text-white">Gelen Havale (Gelir)</option>
                    <option value="gider" className="bg-slate-900 text-white">Giden EFT (Gider)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Gönderen / Alıcı Unvanı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Anadolu Bilişim Teknolojileri"
                  value={gonderenAlan}
                  onChange={e => setGonderenAlan(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tutar (TL) *</label>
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
                <label className="block text-slate-300 font-semibold mb-1">Açıklama</label>
                <input
                  type="text"
                  placeholder="Örn: 2026-004 nolu fatura ödemesi"
                  value={aciklama}
                  onChange={e => setAciklama(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setEkstreModalAcik(false)} className="btn-ikincil py-2 px-4">İptal</button>
                <button type="submit" className="btn-pinatype py-2 px-4 flex items-center gap-1.5">
                  <PlusCircle size={15} /> Ekstreye Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Online Ödeme Linki Gönderme Modalı */}
      {odemeModalAcik && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart w-full max-w-md p-6 space-y-4 animate-scaleUp">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CreditCard className="text-sky-400" /> PayTR / İyzico Ödeme Linki Oluştur
            </h3>

            <form onSubmit={handleLinkOlustur} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Müşteri Cari Seçin</label>
                <select
                  value={seciliCariId}
                  onChange={e => setSeciliCariId(e.target.value)}
                  className="pinatype-select text-xs"
                >
                  <option value="">Cari Seçin...</option>
                  {cariHesaplar.map(c => (
                    <option key={c.id} value={c.id}>{c.unvan}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tahsil Edilecek Tutar (₺)</label>
                <input
                  type="number"
                  placeholder="Örn: 5000"
                  value={odemeTutari}
                  onChange={e => setOdemeTutari(e.target.value)}
                  className="pinatype-input text-xs font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => { setOdemeModalAcik(false); setOlusturulanLink(''); }} className="btn-ikincil text-xs">Kapat</button>
                <button type="submit" className="btn-pinatype text-xs"><Send size={14} /> Link Üret</button>
              </div>
            </form>

            {olusturulanLink && (
              <div className="p-3 rounded-lg bg-slate-900 border border-emerald-500/30 space-y-2 text-xs">
                <span className="text-emerald-400 font-bold block">✓ Özel Tahsilat Linki Hazır:</span>
                <div className="flex items-center gap-2 bg-slate-950 p-2 rounded font-mono text-slate-300 overflow-x-auto">
                  <span className="flex-1 truncate">{olusturulanLink}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(olusturulanLink);
                      toastEkle('Ödeme linki panoya kopyalandı!', 'info');
                    }}
                    className="text-sky-400 hover:text-white p-1"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

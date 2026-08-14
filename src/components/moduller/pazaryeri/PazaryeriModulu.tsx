import React, { useState, useEffect } from 'react';
import { ShoppingBag, Store, RefreshCw, FileText, CheckCircle, Package, ArrowUpRight, Zap, PlusCircle, Trash2, Edit, X } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { pazaryeriSiparisleriGetir } from '../../../utils/pazaryeriSimulasyon';
import { PazaryeriSiparis } from '../../../types/muhasebe';

export const PazaryeriModulu: React.FC = () => {
  const { cariHesaplar, stoklar, faturaEkle, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [siparisler, setSiparisler] = useState<PazaryeriSiparis[]>(() => {
    const kayitli = localStorage.getItem('pinatype_pazaryeri_siparisleri');
    return kayitli ? JSON.parse(kayitli) : pazaryeriSiparisleriGetir();
  });

  useEffect(() => {
    localStorage.setItem('pinatype_pazaryeri_siparisleri', JSON.stringify(siparisler));
  }, [siparisler]);

  const [senkronizeEdiliyor, setSenkronizeEdiliyor] = useState(false);

  // Modal State
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [siparisNo, setSiparisNo] = useState(`TY-${Math.floor(1000000 + Math.random() * 9000000)}`);
  const [platform, setPlatform] = useState<'Trendyol' | 'Hepsiburada' | 'N11' | 'Amazon TR' | 'Shopify'>('Trendyol');
  const [aliciAdSoyad, setAliciAdSoyad] = useState('');
  const [urunAdi, setUrunAdi] = useState(stoklar[0]?.ad || 'Masaüstü Bilgisayar');
  const [miktar, setMiktar] = useState<number | ''>(1);
  const [tutar, setTutar] = useState<number | ''>(stoklar[0]?.satisFiyati || 25000);

  const handleModalAc = (siparis?: PazaryeriSiparis) => {
    if (siparis) {
      setDuzenlenenId(siparis.id);
      setSiparisNo(siparis.siparisNo);
      setPlatform(siparis.platform as any);
      setAliciAdSoyad(siparis.aliciAdSoyad);
      setUrunAdi(siparis.urunAdi);
      setMiktar(siparis.miktar);
      setTutar(siparis.tutar);
    } else {
      setDuzenlenenId(null);
      setSiparisNo(`TY-${Math.floor(1000000 + Math.random() * 9000000)}`);
      setPlatform('Trendyol');
      setAliciAdSoyad('');
      setUrunAdi(stoklar[0]?.ad || 'Masaüstü Bilgisayar');
      setMiktar(1);
      setTutar(stoklar[0]?.satisFiyati || 25000);
    }
    setModalAcik(true);
  };

  const handleSiparisKaydet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aliciAdSoyad.trim()) {
      toastEkle('Lütfen müşteri adını giriniz.', 'error');
      return;
    }
    if (!urunAdi.trim()) {
      toastEkle('Lütfen ürün adını giriniz.', 'error');
      return;
    }
    if (!tutar || Number(tutar) <= 0) {
      toastEkle('Lütfen geçerli bir sipariş tutarı giriniz.', 'error');
      return;
    }

    const t = Number(tutar);
    const m = Number(miktar) || 1;

    if (duzenlenenId) {
      setSiparisler(prev => prev.map(s => s.id === duzenlenenId ? {
        ...s,
        siparisNo: siparisNo.trim(),
        platform,
        aliciAdSoyad: aliciAdSoyad.trim(),
        urunAdi: urunAdi.trim(),
        miktar: m,
        tutar: t
      } : s));
      toastEkle(`${siparisNo} siparişi güncellendi.`, 'success');
    } else {
      const yeni: PazaryeriSiparis = {
        id: `pzr-${Date.now()}`,
        siparisNo: siparisNo.trim(),
        platform,
        aliciAdSoyad: aliciAdSoyad.trim(),
        aliciVknTckn: '11111111111',
        urunAdi: urunAdi.trim(),
        miktar: m,
        tutar: t,
        tarih: new Date().toISOString().split('T')[0],
        durum: 'yeni'
      };
      setSiparisler(prev => [yeni, ...prev]);
      toastEkle(`${platform} siparişi (${yeni.siparisNo}) başarıyla eklendi.`, 'success');
    }

    setDuzenlenenId(null);
    setModalAcik(false);
  };

  const handleSiparisFaturayaDonustur = (siparis: PazaryeriSiparis) => {
    const cari = cariHesaplar[0];
    const stok = stoklar[0];
    if (!cari || !stok) {
      toastEkle('Fatura kesebilmek için en az bir Cari ve Stok kaydı bulunmalıdır.', 'error');
      return;
    }

    faturaEkle({
      faturaNo: `PZR-${siparis.siparisNo}`,
      faturaTipi: 'satis',
      senaryo: 'e-Arsiv',
      cariId: cari.id,
      vadeTarihi: new Date().toISOString().split('T')[0],
      kalemler: [
        {
          id: `kalem-pz-${siparis.id}`,
          stokId: stok.id,
          stokKodu: stok.kod,
          stokAdi: siparis.urunAdi,
          birim: 'Adet',
          miktar: siparis.miktar,
          birimFiyat: siparis.tutar / siparis.miktar,
          kdvOrani: 20,
          iskontoOrani: 0,
          tevkifatOrani: 0,
          araTutar: siparis.tutar,
          iskontoTutari: 0,
          kdvTutari: (siparis.tutar * 0.2),
          tevkifatTutari: 0,
          genelToplam: siparis.tutar
        }
      ],
      notlar: `[${siparis.platform} Pazaryeri Entegrasyon Siparişi: ${siparis.siparisNo}]`
    });

    setSiparisler(prev => prev.map(s => s.id === siparis.id ? { ...s, durum: 'faturasi_kesildi' } : s));
    toastEkle(`${siparis.platform} Siparişi ${siparis.siparisNo} Faturaya Dönüştürüldü ve Stoktan Düşüldü.`, 'success');
  };

  const handleYenile = () => {
    setSenkronizeEdiliyor(true);
    setTimeout(() => {
      setSiparisler(pazaryeriSiparisleriGetir());
      setSenkronizeEdiliyor(false);
      toastEkle('Pazaryeri Mağazaları (Trendyol/Hepsiburada/N11) Senkronize Edildi.', 'info');
    }, 600);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShoppingBag className="text-orange-400" />
            E-Ticaret & Pazaryeri Entegrasyon Paneli
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Trendyol, Hepsiburada, N11, Amazon TR ve Shopify mağazalarınızdan gelen siparişleri otomatik çekin ve tek tıkla e-Fatura kesin.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button onClick={handleYenile} disabled={senkronizeEdiliyor} className="btn-ikincil text-xs py-2 px-3.5 flex items-center gap-1.5">
            <RefreshCw size={15} className={senkronizeEdiliyor ? 'animate-spin' : ''} /> Mağazaları Senkronize Et
          </button>
          <button onClick={() => handleModalAc()} className="btn-pinatype text-xs py-2 px-4 flex items-center gap-1.5">
            <PlusCircle size={16} /> Manuel Sipariş Ekle
          </button>
        </div>
      </div>

      {/* Mağaza Durum Kartları */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { ad: 'Trendyol', durum: 'BAĞLI', renk: 'text-orange-400', border: 'border-orange-500/20' },
          { ad: 'Hepsiburada', durum: 'BAĞLI', renk: 'text-amber-400', border: 'border-amber-500/20' },
          { ad: 'N11', durum: 'BAĞLI', renk: 'text-rose-400', border: 'border-rose-500/20' },
          { ad: 'Shopify / Amazon', durum: 'BAĞLI', renk: 'text-emerald-400', border: 'border-emerald-500/20' }
        ].map((m, i) => (
          <div key={i} className={`pinatype-kart p-4 flex items-center justify-between ${m.border}`}>
            <div className="flex items-center gap-2">
              <Store size={18} className={m.renk} />
              <div>
                <h4 className="text-xs font-bold text-white">{m.ad}</h4>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <Zap size={10} /> API CANLI
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Gelen Pazaryeri Siparişleri Tablosu */}
      <div className="pinatype-kart p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Package size={16} className="text-orange-400" /> Pazaryerlerinden Gelen Yeni Siparişler ({siparisler.length})
        </h3>

        {siparisler.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl space-y-3">
            <p className="text-xs text-slate-400">Henüz sipariş kaydı bulunmuyor.</p>
            <button onClick={() => handleModalAc()} className="btn-pinatype text-xs mx-auto">
              <PlusCircle size={15} /> İlk Siparişi Ekle
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Sipariş No</th>
                  <th className="pb-3">Platform</th>
                  <th className="pb-3">Müşteri</th>
                  <th className="pb-3">Ürün</th>
                  <th className="pb-3 text-center">Miktar</th>
                  <th className="pb-3 text-right">Tutar</th>
                  <th className="pb-3 text-center">Durum / Fatura</th>
                  <th className="pb-3 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {siparisler.map(siparis => (
                  <tr key={siparis.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-mono font-bold text-orange-400">{siparis.siparisNo}</td>
                    <td className="py-3 font-semibold text-white">
                      <span className="rozet rozet-sari">{siparis.platform}</span>
                    </td>
                    <td className="py-3 text-slate-200 font-bold">{siparis.aliciAdSoyad}</td>
                    <td className="py-3 text-slate-300">{siparis.urunAdi}</td>
                    <td className="py-3 text-center font-mono">{siparis.miktar} Adet</td>
                    <td className="py-3 text-right font-mono font-bold text-white">{paraFormatla(siparis.tutar)}</td>
                    <td className="py-3 text-center">
                      {siparis.durum === 'faturasi_kesildi' ? (
                        <span className="rozet rozet-yesil">Fatura Kesildi & Stok Düştü</span>
                      ) : (
                        <button
                          onClick={() => handleSiparisFaturayaDonustur(siparis)}
                          className="btn-pinatype text-xs py-1 px-3 whitespace-nowrap"
                        >
                          <FileText size={13} /> Otomatik Fatura Kes
                        </button>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleModalAc(siparis)}
                          className="p-1 rounded-lg text-slate-400 hover:text-orange-400 hover:bg-orange-500/10 transition-all"
                          title="Siparişi Düzenle"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setSiparisler(prev => prev.filter(item => item.id !== siparis.id));
                            toastEkle(`${siparis.siparisNo} Siparişi Silindi!`, 'success');
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Siparişi Sil"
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

      {/* Yeni / Düzenleme Sipariş Modal */}
      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="pinatype-kart max-w-lg w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-orange-400" size={18} />
                {duzenlenenId ? 'Pazaryeri Siparişini Düzenle' : 'Manuel Pazaryeri Siparişi Ekle'}
              </h3>
              <button
                onClick={() => setModalAcik(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSiparisKaydet} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sipariş No *</label>
                  <input
                    type="text"
                    required
                    value={siparisNo}
                    onChange={e => setSiparisNo(e.target.value)}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Satış Platformu</label>
                  <select
                    value={platform}
                    onChange={e => setPlatform(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="Trendyol" className="bg-slate-900 text-white">Trendyol</option>
                    <option value="Hepsiburada" className="bg-slate-900 text-white">Hepsiburada</option>
                    <option value="N11" className="bg-slate-900 text-white">N11</option>
                    <option value="Amazon TR" className="bg-slate-900 text-white">Amazon TR</option>
                    <option value="Shopify" className="bg-slate-900 text-white">Shopify</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Alıcı Müşteri Ad Soyad *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Burak Özkan"
                  value={aliciAdSoyad}
                  onChange={e => setAliciAdSoyad(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Satılan Ürün Adı *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: 27 inç 165Hz IPS Gaming Monitör"
                  value={urunAdi}
                  onChange={e => setUrunAdi(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Miktar (Adet) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={miktar}
                    onChange={e => setMiktar(e.target.value === '' ? '' : Number(e.target.value))}
                    className="pinatype-input font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Toplam Tutar (TL) *</label>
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
                  {duzenlenenId ? 'Siparişi Güncelle' : 'Siparişi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

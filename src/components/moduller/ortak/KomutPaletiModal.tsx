import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  FileText,
  Users,
  Wallet,
  Package,
  CreditCard,
  Building2,
  Plus,
  ArrowRight,
  TrendingUp,
  X,
  Keyboard,
  FileSpreadsheet,
  Truck,
  Inbox,
  Landmark,
  ShoppingBag,
  Warehouse,
  LucideIcon
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';

interface KomutPaletiModalProps {
  acik: boolean;
  onKapat: () => void;
  onFaturaKesAc?: () => void;
}

interface KomutOgesi {
  id: string;
  kategori: 'modul' | 'eylem' | 'cari' | 'fatura' | 'stok' | 'cek';
  baslik: string;
  altBaslik?: string;
  rozet?: string;
  ikon: LucideIcon;
  islem: () => void;
}

export const KomutPaletiModal: React.FC<KomutPaletiModalProps> = ({ acik, onKapat, onFaturaKesAc }) => {
  const {
    setAktifSekme,
    cariHesaplar,
    faturalar,
    stoklar,
    cekler,
    paraFormatla
  } = useMuhasebe();

  const [aramaMetni, setAramaMetni] = useState('');
  const [seciliIndeks, setSeciliIndeks] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (acik) {
      setAramaMetni('');
      setSeciliIndeks(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [acik]);

  // Tüm eylemler, modüller ve arama verileri
  const sonuclar = useMemo<KomutOgesi[]>(() => {
    const q = aramaMetni.toLowerCase().trim();

    // 1. Modüller ve Sayfalar
    const tumModuller: KomutOgesi[] = [
      { id: 'm-dash', kategori: 'modul', baslik: 'Genel Bakış (Dashboard)', altBaslik: 'Finansal özet ve KPI grafikleri', rozet: 'Sayfa', ikon: TrendingUp, islem: () => { setAktifSekme('dashboard'); onKapat(); } },
      { id: 'm-cari', kategori: 'modul', baslik: 'Cari Hesap Yönetimi', altBaslik: 'Müşteri ve tedarikçi hesapları', rozet: 'Sayfa', ikon: Users, islem: () => { setAktifSekme('cari'); onKapat(); } },
      { id: 'm-kasa', kategori: 'modul', baslik: 'Kasa & Banka Takibi', altBaslik: 'Nakit, banka ve POS hesapları', rozet: 'Sayfa', ikon: Wallet, islem: () => { setAktifSekme('kasa'); onKapat(); } },
      { id: 'm-fat', kategori: 'modul', baslik: 'Satış Faturaları', altBaslik: 'e-Fatura ve e-Arşiv listesi', rozet: 'Sayfa', ikon: FileText, islem: () => { setAktifSekme('fatura'); onKapat(); } },
      { id: 'm-gelen', kategori: 'modul', baslik: 'Gelen e-Faturalar (GİB)', altBaslik: 'Gelen fatura kutusu ve onay', rozet: 'Sayfa', ikon: Inbox, islem: () => { setAktifSekme('gelen-faturalar'); onKapat(); } },
      { id: 'm-stok', kategori: 'modul', baslik: 'Stok Yönetimi', altBaslik: 'Ürün ve hizmet listesi', rozet: 'Sayfa', ikon: Package, islem: () => { setAktifSekme('stok'); onKapat(); } },
      { id: 'm-cek', kategori: 'modul', baslik: 'Çek ve Senet Takibi', altBaslik: 'Alınan ve verilen çekler', rozet: 'Sayfa', ikon: CreditCard, islem: () => { setAktifSekme('cek'); onKapat(); } },
      { id: 'm-teklif', kategori: 'modul', baslik: 'Teklif & Siparişler', altBaslik: 'Müşteri teklifleri ve onaylar', rozet: 'Sayfa', ikon: FileSpreadsheet, islem: () => { setAktifSekme('teklif'); onKapat(); } },
      { id: 'm-irsaliye', kategori: 'modul', baslik: 'e-İrsaliye Sevkiyat', altBaslik: 'Sevkiyat ve irsaliye takibi', rozet: 'Sayfa', ikon: Truck, islem: () => { setAktifSekme('irsaliye'); onKapat(); } },
      { id: 'm-depo', kategori: 'modul', baslik: 'Çoklu Depo Yönetimi', altBaslik: 'Depolar ve transfer fişleri', rozet: 'Sayfa', ikon: Warehouse, islem: () => { setAktifSekme('depo'); onKapat(); } },
      { id: 'm-banka', kategori: 'modul', baslik: 'Açık Bankacılık & POS', altBaslik: 'Banka entegrasyonları', rozet: 'Sayfa', ikon: Landmark, islem: () => { setAktifSekme('banka-pos'); onKapat(); } },
      { id: 'm-pazar', kategori: 'modul', baslik: 'E-Ticaret Pazaryerleri', altBaslik: 'Trendyol, Hepsiburada, Amazon', rozet: 'Sayfa', ikon: ShoppingBag, islem: () => { setAktifSekme('pazaryeri'); onKapat(); } },
      { id: 'm-ayar', kategori: 'modul', baslik: 'Firma Ayarları', altBaslik: 'Firma bilgileri ve sistem yapılandırması', rozet: 'Sayfa', ikon: Building2, islem: () => { setAktifSekme('ayarlar'); onKapat(); } }
    ];

    // 2. Hızlı Eylemler
    const tumEylemler: KomutOgesi[] = [
      {
        id: 'e-yeni-fat',
        kategori: 'eylem',
        baslik: 'Hızlı Fatura Kes (Yeni Fatura)',
        altBaslik: 'Müşteriye e-Fatura / e-Arşiv oluştur',
        rozet: 'Eylem',
        ikon: Plus,
        islem: () => {
          setAktifSekme('fatura');
          onKapat();
          if (onFaturaKesAc) onFaturaKesAc();
        }
      },
      {
        id: 'e-yeni-cari',
        kategori: 'eylem',
        baslik: 'Yeni Cari Hesap Oluştur',
        altBaslik: 'Yeni müşteri veya tedarikçi ekle',
        rozet: 'Eylem',
        ikon: Users,
        islem: () => { setAktifSekme('cari'); onKapat(); }
      },
      {
        id: 'e-yeni-stok',
        kategori: 'eylem',
        baslik: 'Yeni Stok / Hizmet Tanımla',
        altBaslik: 'Yeni ürün kartı ekle',
        rozet: 'Eylem',
        ikon: Package,
        islem: () => { setAktifSekme('stok'); onKapat(); }
      },
      {
        id: 'e-yeni-kasa',
        kategori: 'eylem',
        baslik: 'Yeni Gelir / Gider / Tahsilat Kaydı',
        altBaslik: 'Kasa veya banka hareketi ekle',
        rozet: 'Eylem',
        ikon: Wallet,
        islem: () => { setAktifSekme('kasa'); onKapat(); }
      }
    ];

    if (!q) {
      // Boşken önerilenler: hızlı eylemler ve popüler modüller
      return [...tumEylemler, ...tumModuller.slice(0, 6)];
    }

    // Arama filtrelemesi
    const filtrelenenModuller = tumModuller.filter(m =>
      m.baslik.toLowerCase().includes(q) || (m.altBaslik && m.altBaslik.toLowerCase().includes(q))
    );

    const filtrelenenEylemler = tumEylemler.filter(e =>
      e.baslik.toLowerCase().includes(q) || (e.altBaslik && e.altBaslik.toLowerCase().includes(q))
    );

    // Cariler
    const filtrelenenCariler: KomutOgesi[] = cariHesaplar
      .filter(c => c.unvan.toLowerCase().includes(q) || c.vergiNoTckn.includes(q))
      .slice(0, 5)
      .map(c => ({
        id: `c-${c.id}`,
        kategori: 'cari',
        baslik: c.unvan,
        altBaslik: `${c.tip === 'musteri' ? 'Müşteri' : 'Tedarikçi'} • VKN/TCKN: ${c.vergiNoTckn || '-'} • Bakiye: ${paraFormatla(c.alacakBakiye || c.borcBakiye)}`,
        rozet: c.tip === 'musteri' ? 'Müşteri' : 'Tedarikçi',
        ikon: Users,
        islem: () => { setAktifSekme('cari'); onKapat(); }
      }));

    // Faturalar
    const filtrelenenFaturalar: KomutOgesi[] = faturalar
      .filter(f => f.faturaNo.toLowerCase().includes(q) || f.cariUnvan.toLowerCase().includes(q))
      .slice(0, 5)
      .map(f => ({
        id: `f-${f.id}`,
        kategori: 'fatura',
        baslik: `${f.faturaNo} — ${f.cariUnvan}`,
        altBaslik: `Tarih: ${f.tarih} • Tutar: ${paraFormatla(f.genelToplam)} • Durum: ${f.durum.toUpperCase()}`,
        rozet: f.senaryo,
        ikon: FileText,
        islem: () => { setAktifSekme('fatura'); onKapat(); }
      }));

    // Stoklar
    const filtrelenenStoklar: KomutOgesi[] = stoklar
      .filter(s => s.ad.toLowerCase().includes(q) || s.kod.toLowerCase().includes(q))
      .slice(0, 5)
      .map(s => ({
        id: `s-${s.id}`,
        kategori: 'stok',
        baslik: `${s.kod} — ${s.ad}`,
        altBaslik: `Stok: ${s.miktar} ${s.birim} • Satış: ${paraFormatla(s.satisFiyati)} + %${s.kdvOrani} KDV`,
        rozet: s.kategori,
        ikon: Package,
        islem: () => { setAktifSekme('stok'); onKapat(); }
      }));

    // Çekler
    const filtrelenenCekler: KomutOgesi[] = cekler
      .filter(c => 
        (c.cekNo && c.cekNo.toLowerCase().includes(q)) || 
        (c.kesideci && c.kesideci.toLowerCase().includes(q)) || 
        (c.alacakliUnvan && c.alacakliUnvan.toLowerCase().includes(q)) ||
        (c.bankaAdi && c.bankaAdi.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map(c => ({
        id: `ck-${c.id}`,
        kategori: 'cek',
        baslik: `Çek #${c.cekNo} — ${c.kesideci || c.alacakliUnvan || 'Çek'}`,
        altBaslik: `${c.bankaAdi} • Vade: ${c.vadeTarihi} • Tutar: ${paraFormatla(c.tutar)}`,
        rozet: c.tur === 'alinan' ? 'Alınan Çek' : 'Verilen Çek',
        ikon: CreditCard,
        islem: () => { setAktifSekme('cek'); onKapat(); }
      }));

    return [
      ...filtrelenenEylemler,
      ...filtrelenenModuller,
      ...filtrelenenCariler,
      ...filtrelenenFaturalar,
      ...filtrelenenStoklar,
      ...filtrelenenCekler
    ];
  }, [aramaMetni, cariHesaplar, faturalar, stoklar, cekler, paraFormatla, setAktifSekme, onKapat, onFaturaKesAc]);

  // Klavye Yön Tuşları Yönetimi
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSeciliIndeks(prev => (prev < sonuclar.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSeciliIndeks(prev => (prev > 0 ? prev - 1 : sonuclar.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (sonuclar[seciliIndeks]) {
        sonuclar[seciliIndeks].islem();
      }
    } else if (e.key === 'Escape') {
      onKapat();
    }
  };

  if (!acik) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="w-full max-w-2xl bg-[#0F172A] border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp text-slate-200 flex flex-col max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Arama Başlık & Input */}
        <div className="p-4 border-b border-white/10 flex items-center gap-3 relative bg-white/[0.02]">
          <Search size={20} className="text-[#C71140] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Cari, Fatura, Stok, Çek veya Modül ara... (veya klavyeden 'Yeni Fatura' yaz)"
            value={aramaMetni}
            onChange={e => {
              setAramaMetni(e.target.value);
              setSeciliIndeks(0);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none text-white text-sm focus:outline-none placeholder-slate-500 font-medium"
          />
          {aramaMetni && (
            <button
              onClick={() => setAramaMetni('')}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X size={16} />
            </button>
          )}
          <button
            onClick={onKapat}
            className="text-[11px] px-2 py-1 bg-white/10 rounded-md text-slate-400 font-mono hover:text-white"
          >
            ESC
          </button>
        </div>

        {/* Sonuç Listesi */}
        <div ref={listeRef} className="overflow-y-auto p-2 flex-1 space-y-1">
          {sonuclar.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <p className="text-sm font-semibold">"{aramaMetni}" ile eşleşen sonuç bulunamadı.</p>
              <p className="text-xs text-slate-500 mt-1">Cari ünvanı, fatura numarası veya ürün kodu deneyin.</p>
            </div>
          ) : (
            sonuclar.map((oge, idx) => {
              const Icon = oge.ikon;
              const secili = idx === seciliIndeks;
              return (
                <div
                  key={oge.id}
                  onClick={() => oge.islem()}
                  onMouseEnter={() => setSeciliIndeks(idx)}
                  className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-3 transition-all ${
                    secili
                      ? 'bg-[#C71140]/20 border border-[#C71140]/40 text-white shadow-md'
                      : 'hover:bg-white/5 border border-transparent text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        oge.kategori === 'eylem'
                          ? 'bg-[#C71140] text-white'
                          : oge.kategori === 'cari'
                          ? 'bg-blue-500/20 text-blue-400'
                          : oge.kategori === 'fatura'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : oge.kategori === 'stok'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold truncate text-white flex items-center gap-2">
                        <span>{oge.baslik}</span>
                        {oge.rozet && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-slate-300 font-normal">
                            {oge.rozet}
                          </span>
                        )}
                      </div>
                      {oge.altBaslik && (
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {oge.altBaslik}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-slate-400">
                    {secili && <ArrowRight size={14} className="text-[#C71140] animate-pulse" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Alt Bilgi Barı */}
        <div className="px-4 py-2.5 bg-black/40 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">↓</kbd> Gezin
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">↵</kbd> Seç
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">ESC</kbd> Kapat
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-[#C71140] font-semibold">
            <Keyboard size={13} />
            <span>Pinatype Hızlı Arama</span>
          </div>
        </div>
      </div>
    </div>
  );
};

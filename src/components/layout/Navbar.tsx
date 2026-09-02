import React from 'react';
import { Menu, Plus, Bell, Search, Calendar, ShieldCheck, TrendingUp, Sun, Moon, Keyboard, Lock } from 'lucide-react';
import { useMuhasebe } from '../../context/MuhasebeContext';
import { useToast } from '../../context/ToastContext';

interface NavbarProps {
  setMobilAcik: (acik: boolean) => void;
  onKisayolAc?: () => void;
  onAramaAc?: () => void;
  onBildirimAc?: () => void;
  onDovizAc?: () => void;
  onKilitAc?: () => void;
  bildirimSayisi?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  setMobilAcik,
  onKisayolAc,
  onAramaAc,
  onBildirimAc,
  onDovizAc,
  onKilitAc,
  bildirimSayisi = 0
}) => {
  const { aktifKullanici, dovizKurlari, setAktifSekme, tema, temaDegistir } = useMuhasebe();
  const { toastEkle } = useToast();

  const bugunTarih = new Date().toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'short'
  });

  const handleTemaDegistir = () => {
    temaDegistir();
    toastEkle(tema === 'dark' ? 'Aydınlık Temaya Geçildi' : 'Koyu Temaya Geçildi', 'info');
  };

  return (
    <header className="h-16 border-b border-white/10 bg-[#0A0E17]/95 backdrop-blur-xl sticky top-0 z-30 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 shadow-xl select-none max-w-full overflow-hidden">
      {/* SOL ALAN: Mobil Menü, Mobil Arama, Tarih & TCMB Kurları */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          onClick={() => setMobilAcik(true)}
          title="Menüyü Aç"
          className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all shrink-0"
        >
          <Menu size={20} />
        </button>

        {/* Mobil Arama Butonu */}
        {onAramaAc && (
          <button
            onClick={onAramaAc}
            title="Arama Yap (Ctrl+K)"
            className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all shrink-0"
          >
            <Search size={19} />
          </button>
        )}

        {/* Günün Tarihi */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-300 bg-white/[0.04] px-3 py-1.5 rounded-xl border border-white/10 whitespace-nowrap">
          <Calendar size={14} className="text-[#C71140] shrink-0" />
          <span>{bugunTarih}</span>
        </div>

        {/* TCMB Canlı Döviz Kuru Pill Rozeti (Tıklanabilir) */}
        <button
          onClick={onDovizAc}
          title="TCMB Döviz Çeviriciyi Aç"
          className="hidden 2xl:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-[11px] font-mono whitespace-nowrap transition-all cursor-pointer hover:border-emerald-500/40"
        >
          <span className="text-slate-400 font-bold flex items-center gap-1 shrink-0">
            <TrendingUp size={13} className="text-emerald-400 shrink-0" />
            TCMB:
          </span>
          <span className="text-slate-300">USD <span className="font-bold text-emerald-400">₺{dovizKurlari.USD}</span></span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">EUR <span className="font-bold text-emerald-400">₺{dovizKurlari.EUR}</span></span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">GBP <span className="font-bold text-emerald-400">₺{dovizKurlari.GBP}</span></span>
        </button>
      </div>

      {/* ORTA ALAN: Arama Barı (Tıklanınca Ctrl+K Komut Paleti Açılır) */}
      <div
        onClick={onAramaAc}
        className="relative hidden md:block flex-1 max-w-xs min-w-[140px] mx-2 cursor-pointer group"
      >
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-white transition-colors z-10 pointer-events-none" />
        <input
          type="text"
          readOnly
          placeholder="Cari, Fatura, Çek veya Ürün ara..."
          className="w-full pinatype-input pinatype-input-icon text-xs py-1.5 bg-white/[0.04] group-hover:bg-white/[0.08] border-white/10 group-hover:border-[#C71140] rounded-xl whitespace-nowrap cursor-pointer pointer-events-none pr-14"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 font-mono text-[10px] text-slate-400 bg-white/10 px-1.5 py-0.5 rounded border border-white/10">
          <span>Ctrl K</span>
        </div>
      </div>

      {/* SAĞ ALAN: Kısayol + Tema Anahtarı + Hızlı Fatura Kes + Bildirim + Profil */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Klavye Kısayolları Haritası Butonu (Masaüstü/Tablet) */}
        {onKisayolAc && (
          <button
            onClick={onKisayolAc}
            title="Klavye Kısayolları Rehberi (?)"
            className="hidden sm:flex p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all shrink-0"
          >
            <Keyboard size={18} />
          </button>
        )}

        {/* Tema Anahtarlayıcısı (Dark / Light Theme Switcher) */}
        <button
          onClick={handleTemaDegistir}
          title={tema === 'dark' ? 'Aydınlık Temaya Geç' : 'Koyu Temaya Geç'}
          className="p-2 rounded-xl text-amber-400 hover:bg-white/10 transition-all shrink-0 flex items-center gap-1.5 text-xs font-bold"
        >
          {tema === 'dark' ? <Sun size={18} /> : <Moon size={18} className="text-blue-400" />}
        </button>

        {/* Hızlı Fatura Kes Butonu (Mobil için İkon, Masaüstü için Metin) */}
        <button
          onClick={() => setAktifSekme('fatura')}
          title="Hızlı Fatura Kes"
          className="btn-pinatype text-xs py-2 px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 font-bold shadow-lg shadow-[#C71140]/20 hover:scale-[1.02] transition-all whitespace-nowrap shrink-0"
        >
          <Plus size={16} className="shrink-0" />
          <span className="hidden md:inline whitespace-nowrap">Hızlı Fatura Kes</span>
        </button>

        {/* Bildirim Zili & Çekmece Tetikleyicisi */}
        <button
          onClick={onBildirimAc}
          title="Bildirim ve Uyarı Merkezi"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all relative shrink-0"
        >
          <Bell size={18} />
          {bildirimSayisi > 0 ? (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C71140] text-[9px] font-bold text-white flex items-center justify-center animate-pulse">
              {bildirimSayisi > 9 ? '9+' : bildirimSayisi}
            </span>
          ) : (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500"></span>
          )}
        </button>

        {/* Güvenli Ekran Kilidi Butonu (Masaüstü/Tablet) */}
        {onKilitAc && (
          <button
            onClick={onKilitAc}
            title="Ekranı Güvenli Kilitle"
            className="hidden sm:flex p-2 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-white/10 transition-all shrink-0"
          >
            <Lock size={17} />
          </button>
        )}

        {/* Aktif Kullanıcı Rozet Kartı */}
        {aktifKullanici && (
          <div className="flex items-center gap-2 pl-1.5 sm:pl-2.5 border-l border-white/10 whitespace-nowrap shrink-0">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${aktifKullanici.avatarColor} flex items-center justify-center text-white font-bold text-xs shadow-md ring-2 ring-[#C71140]/40 shrink-0`}>
              {aktifKullanici.adSoyad.charAt(0)}
            </div>
            <div className="hidden 2xl:flex flex-col text-left whitespace-nowrap leading-tight">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-xs font-bold text-slate-100 whitespace-nowrap">{aktifKullanici.adSoyad}</span>
                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider flex items-center gap-0.5 whitespace-nowrap">
                  <ShieldCheck size={10} className="shrink-0" /> Aktif
                </span>
              </div>
              <span className="text-[10px] text-slate-400 whitespace-nowrap mt-0.5">{aktifKullanici.unvan}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

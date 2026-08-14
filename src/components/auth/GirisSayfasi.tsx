import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, ArrowRight, Sparkles, UserCheck } from 'lucide-react';
import { Logo } from '../layout/Logo';
import { useMuhasebe } from '../../context/MuhasebeContext';
import { demoKullanicilar } from '../../mock/baslangicVerileri';

export const GirisSayfasi: React.FC = () => {
  const { oturumAc } = useMuhasebe();

  const [eposta, setEposta] = useState('demo@pinatype.com');
  const [sifre, setSifre] = useState('123456');
  const [hataMesaji, setHataMesaji] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const demoUser = demoKullanicilar[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHataMesaji('');

    if (!eposta || !sifre) {
      setHataMesaji('Lütfen e-posta ve şifrenizi giriniz.');
      return;
    }

    setYukleniyor(true);
    setTimeout(() => {
      oturumAc(eposta, sifre);
    }, 500);
  };

  const hizliDemoGiris = () => {
    setEposta(demoUser.eposta);
    setSifre('123456');
    setYukleniyor(true);
    setTimeout(() => {
      oturumAc(demoUser.eposta, '123456');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Arka Plan Glow Efektleri */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#C71140]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6 animate-fadeIn">
        {/* Giriş Kartı */}
        <div className="pinatype-kart p-8 space-y-6 shadow-2xl border-white/10">
          {/* Logo ve Başlık */}
          <div className="flex flex-col items-center text-center space-y-3">
            <Logo size="lg" />
            <h2 className="text-xl font-black text-white tracking-tight mt-1">
              Bulut Ön Muhasebe Portalı
            </h2>
            <p className="text-xs text-slate-400">
              Hoş geldiniz! Hesabınıza giriş yapın veya tek tıkla demo hesabına bağlanın.
            </p>
          </div>

          {/* Hata Bildirimi */}
          {hataMesaji && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold animate-scaleUp text-center">
              {hataMesaji}
            </div>
          )}

          {/* Giriş Formu */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">E-Posta Adresi</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="demo@pinatype.com"
                  value={eposta}
                  onChange={e => setEposta(e.target.value)}
                  className="pinatype-input pinatype-input-icon text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Şifre</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={sifre}
                  onChange={e => setSifre(e.target.value)}
                  className="pinatype-input pinatype-input-icon text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" defaultChecked className="rounded bg-slate-800 border-white/20 text-[#C71140]" />
                Beni Hatırla
              </label>
              <a href="#sifremi-unuttum" onClick={e => e.preventDefault()} className="text-slate-400 hover:text-white transition-colors">
                Şifremi Unuttum?
              </a>
            </div>

            <button
              type="submit"
              disabled={yukleniyor}
              className="w-full btn-pinatype py-3 text-xs font-bold uppercase tracking-wider"
            >
              {yukleniyor ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Giriş Yapılıyor...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sisteme Giriş Yap <ArrowRight size={16} />
                </span>
              )}
            </button>
          </form>

          {/* TEK TIKLA DEMO GİRİŞİ */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck size={14} className="text-[#C71140]" />
                Hızlı Demo Hesabı Girişi
              </span>
            </div>

            <button
              type="button"
              onClick={hizliDemoGiris}
              className="w-full p-3 rounded-xl bg-gradient-to-r from-white/[0.05] to-white/[0.02] hover:bg-white/[0.08] border border-white/10 hover:border-[#C71140]/50 transition-all flex items-center justify-between group shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${demoUser.avatarColor} flex items-center justify-center text-white font-bold text-sm shadow-md`}>
                  {demoUser.adSoyad.charAt(0)}
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white group-hover:text-[#C71140] transition-colors">
                      {demoUser.adSoyad}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">{demoUser.eposta}</span>
                </div>
              </div>

              <span className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#C71140] text-white shadow-md group-hover:scale-105 transition-all flex items-center gap-1">
                <ArrowRight size={14} />
                Demo İle Başla
              </span>
            </button>
          </div>
        </div>

        {/* Alt Güvenlik Bilgisi */}
        <div className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
          <ShieldCheck size={15} className="text-emerald-400" />
          <span>Pinatype 256-Bit SSL Şifreli Güvenli Bulut Altyapısı</span>
        </div>
      </div>
    </div>
  );
};

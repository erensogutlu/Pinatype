import React, { useState, useEffect, useCallback } from 'react';
import { Lock, LogOut, ShieldCheck, KeyRound, AlertCircle, Delete } from 'lucide-react';
import { Logo } from '../../layout/Logo';

interface EkranKilidiModalProps {
  kilitli: boolean;
  onKilitAc: () => void;
  onCikisYap?: () => void;
  kullaniciAdi?: string;
}

export const EkranKilidiModal: React.FC<EkranKilidiModalProps> = ({
  kilitli,
  onKilitAc,
  onCikisYap,
  kullaniciAdi = 'Ahmet Yılmaz'
}) => {
  const [pin, setPin] = useState('');
  const [hata, setHata] = useState(false);
  const [sallan, setSallan] = useState(false);

  useEffect(() => {
    if (kilitli) {
      setPin('');
      setHata(false);
    }
  }, [kilitli]);

  const handleTusBas = useCallback((rakam: string) => {
    setPin(prevPin => {
      if (prevPin.length >= 4) return prevPin;
      const yeniPin = prevPin + rakam;
      setHata(false);

      if (yeniPin.length === 4) {
        const kayitliPin = localStorage.getItem('pinatype_kilit_pini') || '1234';
        if (yeniPin === kayitliPin) {
          setTimeout(() => {
            onKilitAc();
            setPin('');
          }, 150);
        } else {
          setHata(true);
          setSallan(true);
          setTimeout(() => {
            setSallan(false);
            setPin('');
          }, 600);
        }
      }
      return yeniPin;
    });
  }, [onKilitAc]);

  const handleSil = useCallback(() => {
    setPin(prev => prev.slice(0, -1));
    setHata(false);
  }, []);

  // Fiziksel Klavye Desteği (0-9 rakamları ve Backspace tuşları)
  useEffect(() => {
    if (!kilitli) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleTusBas(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleSil();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [kilitli, handleTusBas, handleSil]);

  if (!kilitli) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#0A0E17]/95 backdrop-blur-xl flex items-center justify-center p-4 py-6 overflow-y-auto animate-fadeIn">
      <div className="w-full max-w-[340px] sm:max-w-[360px] p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl text-center space-y-3.5 sm:space-y-4 animate-scaleUp relative overflow-hidden my-auto">
        
        {/* Güvenlik Işıltısı */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#C71140]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo & Başlık */}
        <div className="flex flex-col items-center">
          <Logo size="md" />
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <ShieldCheck size={13} />
            Mali Veriler Koruma Altında
          </div>
        </div>

        <div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">Oturum Kilitlendi</h3>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
            <span className="font-semibold text-slate-200">{kullaniciAdi}</span>, devam etmek için PIN kodunuzu giriniz.
          </p>
        </div>

        {/* PIN Noktaları */}
        <div className={`flex justify-center items-center gap-3 py-1 ${sallan ? 'animate-bounce text-rose-500' : ''}`}>
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                pin.length > i
                  ? 'bg-[#C71140] scale-110 shadow-lg shadow-[#C71140]/50'
                  : 'bg-white/10 border border-white/20'
              }`}
            />
          ))}
        </div>

        {hata ? (
          <p className="text-[11px] text-rose-400 font-medium flex items-center justify-center gap-1 animate-fadeIn">
            <AlertCircle size={13} />
            Hatalı PIN kodu! (Varsayılan PIN: 1234)
          </p>
        ) : (
          <p className="text-[10px] sm:text-[11px] text-slate-500">
            Klavyenizdeki rakamları veya tuş takımını kullanabilirsiniz.
          </p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-0.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleTusBas(num)}
              className="h-9 sm:h-10 rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-white font-mono font-bold text-base sm:text-lg border border-white/5 hover:border-white/20 transition-all flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div className="h-9 sm:h-10 flex items-center justify-center">
            {onCikisYap && (
              <button
                type="button"
                onClick={onCikisYap}
                className="w-full h-full rounded-xl bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 text-rose-400 text-xs font-semibold border border-rose-500/20 transition-all flex items-center justify-center gap-1"
                title="Oturumu Kapat"
              >
                <LogOut size={13} />
                Çıkış
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => handleTusBas('0')}
            className="h-9 sm:h-10 rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-white font-mono font-bold text-base sm:text-lg border border-white/5 hover:border-white/20 transition-all flex items-center justify-center"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleSil}
            className="h-9 sm:h-10 rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-slate-300 hover:text-white font-semibold text-xs border border-white/5 hover:border-white/20 transition-all flex items-center justify-center gap-1"
          >
            <Delete size={14} />
            Sil
          </button>
        </div>

        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500">
          <span className="flex items-center gap-1 text-slate-400">
            <KeyRound size={11} className="text-[#C71140]" />
            Varsayılan PIN: <strong className="text-slate-300 font-mono">1234</strong>
          </span>
          {onCikisYap && (
            <button
              type="button"
              onClick={onCikisYap}
              className="text-slate-400 hover:text-rose-400 transition-colors"
            >
              Giriş Ekranına Dön
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

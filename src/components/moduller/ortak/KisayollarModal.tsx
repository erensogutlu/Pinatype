import React from 'react';
import { Keyboard, X, Command } from 'lucide-react';

interface KisayollarModalProps {
  acik: boolean;
  onKapat: () => void;
}

export const KisayollarModal: React.FC<KisayollarModalProps> = ({ acik, onKapat }) => {
  if (!acik) return null;

  const kisayolListesi = [
    { tus: 'N', aciklama: 'Hızlı Yeni Fatura Modülünü Aç' },
    { tus: 'C', aciklama: 'Cari Hesaplar Sayfasına Git' },
    { tus: 'K', aciklama: 'Kasa & Banka İşlemleri Sayfasına Git' },
    { tus: 'S', aciklama: 'Stok Yönetimi Sayfasına Git' },
    { tus: 'D', aciklama: 'Genel Durum (Dashboard) Sayfasına Git' },
    { tus: 'R', aciklama: 'Finansal Raporlar Ekranına Git' },
    { tus: '?', aciklama: 'Bu Klavye Kısayolları Yardım Modalını Aç' },
    { tus: 'Esc', aciklama: 'Açık Modalı veya Arama Kutusu Odaklanmasını Kapat' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="pinatype-kart w-full max-w-md max-h-[90vh] flex flex-col p-6 animate-scaleUp border-white/20 shadow-2xl">
        {/* Modal Başlık */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Keyboard size={18} className="text-[#C71140]" />
            Klavye Kısayolları Haritası
          </h2>
          <button onClick={onKapat} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Modal İçerik (Kaydırılabilir) */}
        <div className="overflow-y-auto py-4 space-y-3 flex-1 pr-1.5 custom-scrollbar">
          <p className="text-xs text-slate-400 leading-relaxed">
            Uygulama içerisinde herhangi bir yerdeyken aşağıdaki tuşlara basarak hızlı geçiş yapabilirsiniz:
          </p>

          <div className="space-y-2">
            {kisayolListesi.map(k => (
              <div
                key={k.tus}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/5 text-xs transition-colors"
              >
                <span className="text-slate-300 font-semibold">{k.aciklama}</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-[#C71140]/20 text-[#E0184A] border border-[#C71140]/40 font-mono font-bold text-xs min-w-[2.2rem] text-center shadow-sm">
                  {k.tus}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Altlık (Sabit) */}
        <div className="pt-3 border-t border-white/10 flex justify-end shrink-0">
          <button onClick={onKapat} className="btn-pinatype text-xs py-2.5 px-6 font-bold">
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};

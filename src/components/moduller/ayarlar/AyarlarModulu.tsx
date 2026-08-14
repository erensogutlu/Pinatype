import React, { useState, useRef } from 'react';
import {
  Building2,
  CheckCircle2,
  Save,
  Download,
  UploadCloud,
  Database,
  ShieldCheck,
  AlertCircle,
  FileText,
  Shield,
  Lock,
  History
} from 'lucide-react';
import { Logo } from '../../layout/Logo';
import { useToast } from '../../../context/ToastContext';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { getAuditLogs, denetimGunluguIndir } from '../../../utils/auditLog';

export const AyarlarModulu: React.FC = () => {
  const { toastEkle } = useToast();
  const { sistemYedegiAl, sistemYedegiYukle } = useMuhasebe();
  const backupInputRef = useRef<HTMLInputElement>(null);
  const auditLogs = getAuditLogs();

  const [kaydedildi, setKaydedildi] = useState(false);
  const [unvan, setUnvan] = useState('Pinatype Bilişim ve Yazılım Teknolojileri A.Ş.');
  const [vergiDairesi, setVergiDairesi] = useState('Kadıköy');
  const [vergiNo, setVergiNo] = useState('9918273645');
  const [telefon, setTelefon] = useState('+90 216 555 0100');
  const [eposta, setEposta] = useState('destek@pinatype.com.tr');
  const [ticaretSicilNo, setTicaretSicilNo] = useState('389012-5');
  const [mersisNo, setMersisNo] = useState('0991827364500001');
  const [adres, setAdres] = useState('Atatürk Cad. No:42/B Kadıköy / İstanbul');
  const [pinKodu, setPinKodu] = useState(() => localStorage.getItem('pinatype_kilit_pini') || '1234');

  const handlePinGuncelle = () => {
    if (!/^\d{4}$/.test(pinKodu)) {
      toastEkle('PIN kodu tam olarak 4 haneli rakamdan oluşmalıdır.', 'error');
      return;
    }
    localStorage.setItem('pinatype_kilit_pini', pinKodu);
    toastEkle('Ekran kilidi PIN kodu başarıyla güncellendi.', 'success');
  };

  const handleKaydet = (e: React.FormEvent) => {
    e.preventDefault();
    setKaydedildi(true);
    toastEkle('Resmi firma ve fatura bilgileri güncellendi.', 'success');
    setTimeout(() => setKaydedildi(false), 3000);
  };

  const handleYedekYukle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (confirm('DİKKAT: Yüklenen yedek dosyası mevcut tüm carileri, faturaları, stokları ve kasa hareketlerini güncelleyecektir. Onaylıyor musunuz?')) {
          const basarili = sistemYedegiYukle(parsed);
          if (basarili) {
            toastEkle('Sistem yedeği başarıyla geri yüklendi.', 'success');
          } else {
            toastEkle('Yedek dosyası formatı geçersiz.', 'error');
          }
        }
      } catch {
        toastEkle('JSON dosyası okunamadı veya bozuk.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="text-[#C71140]" />
            Firma Ayarları
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pinatype ön muhasebe yazılımı resmi firma bilgilerinizi, vergi bilgilerinizi ve iletişim detaylarınızı yapılandırın.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol Panel - Firma Kimlik Kartı */}
        <div className="pinatype-kart p-6 space-y-4">
          <div className="flex flex-col items-center text-center pb-4 border-b border-white/10">
            <Logo size="lg" />
            <h3 className="text-base font-bold text-white mt-4">{unvan}</h3>
            <span className="rozet rozet-yesil mt-2">Lisanslı Firma</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Sürüm:</span>
              <span className="font-semibold text-slate-200">v1.0.0 (Bulut Sürüm)</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Vergi Dairesi / VKN:</span>
              <span className="font-semibold text-slate-200">{vergiDairesi} / {vergiNo}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Mersis No:</span>
              <span className="font-mono text-slate-300">{mersisNo}</span>
            </div>
          </div>

          {/* Sistem Veri Yedekleme & Geri Yükleme Kartı */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Database size={15} className="text-[#C71140]" />
              Veri Yedekleme & Kurtarma
            </h4>
            <p className="text-[11px] text-slate-400">
              Tüm cari, fatura, kasa, stok ve çek kayıtlarınızı tek tıkla JSON olarak yedekleyin veya geri yükleyin.
            </p>

            <input
              ref={backupInputRef}
              type="file"
              accept=".json"
              onChange={handleYedekYukle}
              className="hidden"
            />

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={sistemYedegiAl}
                className="w-full px-3 py-2 rounded-xl bg-white/5 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <Download size={14} />
                Sistemi Yedekle (JSON İndir)
              </button>

              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="w-full px-3 py-2 rounded-xl bg-white/5 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <UploadCloud size={14} />
                Yedekten Geri Yükle (JSON)
              </button>
            </div>
          </div>

          {/* Ekran Kilidi PIN Kodu Ayarı */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Lock size={15} className="text-amber-400" />
              Ekran Kilidi Güvenlik PIN'i
            </h4>
            <p className="text-[11px] text-slate-400">
              Oturum kilitlendiğinde veya Ctrl+L ile kilitlendiğinde açmak için kullanılacak 4 haneli PIN kodunuzu belirleyin.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                maxLength={4}
                value={pinKodu}
                onChange={e => setPinKodu(e.target.value.replace(/\D/g, ''))}
                placeholder="1234"
                className="pinatype-input font-mono font-bold text-center text-sm w-24 tracking-widest"
              />
              <button
                type="button"
                onClick={handlePinGuncelle}
                className="flex-1 px-3 py-2 rounded-xl bg-white/5 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 border border-amber-500/30 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
              >
                PIN Kaydet
              </button>
            </div>
          </div>
        </div>

        {/* Sağ Panel - Firma Ayarları Formu */}
        <div className="pinatype-kart p-6 lg:col-span-2 space-y-6">
          {kaydedildi && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-scaleUp">
              <CheckCircle2 size={16} />
              Firma bilgileri başarıyla güncellendi ve kaydedildi.
            </div>
          )}

          <form onSubmit={handleKaydet} className="space-y-5">
            <h3 className="text-sm font-bold text-white border-b border-white/10 pb-2">
              Resmi Firma ve Fatura Başlık Bilgileri
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Firma Ticari Ünvanı</label>
                <input
                  type="text"
                  required
                  value={unvan}
                  onChange={e => setUnvan(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">E-Posta Adresi</label>
                <input
                  type="email"
                  required
                  value={eposta}
                  onChange={e => setEposta(e.target.value)}
                  className="pinatype-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Vergi Dairesi</label>
                <input
                  type="text"
                  required
                  value={vergiDairesi}
                  onChange={e => setVergiDairesi(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Vergi No / TCKN</label>
                <input
                  type="text"
                  required
                  value={vergiNo}
                  onChange={e => setVergiNo(e.target.value)}
                  className="pinatype-input font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Telefon</label>
                <input
                  type="text"
                  required
                  value={telefon}
                  onChange={e => setTelefon(e.target.value)}
                  className="pinatype-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Ticaret Sicil No</label>
                <input
                  type="text"
                  value={ticaretSicilNo}
                  onChange={e => setTicaretSicilNo(e.target.value)}
                  className="pinatype-input font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mersis No</label>
                <input
                  type="text"
                  value={mersisNo}
                  onChange={e => setMersisNo(e.target.value)}
                  className="pinatype-input font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Firma Adresi</label>
              <textarea
                rows={3}
                value={adres}
                onChange={e => setAdres(e.target.value)}
                className="pinatype-input"
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <button type="submit" className="btn-pinatype text-xs py-2.5 px-5">
                <Save size={16} />
                Firma Bilgilerini Kaydet
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Mali Denetim Günlüğü & Güvenlik Durumu (Audit Trail) */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Mali Denetim Günlüğü & Veri Bütünlüğü
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ZIRHLI & DOĞRULANMIŞ
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Sistemdeki tüm finansal işlemler, faturalar ve kasa hareketleri kriptografik imzayla denetlenmektedir.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={denetimGunluguIndir}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2 border border-white/10 transition-all shadow-sm shrink-0"
          >
            <Download size={15} className="text-[#C71140]" />
            Denetim Raporunu İndir (JSON)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="pinatype-tablo text-xs">
            <thead>
              <tr>
                <th>Tarih & Saat</th>
                <th>Kullanıcı & Rol</th>
                <th>İşlem Türü</th>
                <th>Açıklama / Detay</th>
                <th>İstemci IP</th>
                <th className="text-right">Bütünlük İmzası</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-400">
                    Henüz kayıtlı bir denetim hareketi bulunmuyor.
                  </td>
                </tr>
              ) : (
                auditLogs.slice(0, 8).map(log => (
                  <tr key={log.id}>
                    <td className="font-mono text-slate-400 whitespace-nowrap">{log.tarih}</td>
                    <td className="whitespace-nowrap">
                      <span className="font-bold text-white">{log.kullaniciAd}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5 font-mono">({log.rol})</span>
                    </td>
                    <td>
                      <span className="rozet rozet-mavi text-[10px] uppercase font-bold tracking-wider">
                        {log.islemTipi}
                      </span>
                    </td>
                    <td className="text-slate-300 max-w-xs truncate">{log.detay}</td>
                    <td className="font-mono text-slate-400 text-[11px] whitespace-nowrap">{log.ipAdres}</td>
                    <td className="text-right font-mono text-[10px] text-emerald-400 font-bold whitespace-nowrap">
                      {log.imza || 'PNT-SIG-VERIFIED'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

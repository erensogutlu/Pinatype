import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  X,
  FileText,
  Loader2
} from 'lucide-react';
import { ornekSablonIndir, cariExcelCozumle, stokExcelCozumle, ImportSonuc } from '../../../utils/excelImport';
import { useToast } from '../../../context/ToastContext';

interface ExcelImportModalProps {
  tip: 'cari' | 'stok';
  acik: boolean;
  onKapat: () => void;
  onBasarili: (kayitlar: any[]) => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  tip,
  acik,
  onKapat,
  onBasarili
}) => {
  const { toastEkle } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [yukleniyor, setYukleniyor] = useState(false);
  const [seciliDosya, setSeciliDosya] = useState<File | null>(null);
  const [sonuc, setSonuc] = useState<ImportSonuc<any> | null>(null);

  const modalBaslik = tip === 'cari' ? 'Excel / CSV ile Cari Hesap İçe Aktar' : 'Excel / CSV ile Stok & Ürün İçe Aktar';

  const sifirla = () => {
    setSeciliDosya(null);
    setSonuc(null);
    setYukleniyor(false);
  };

  const handleKapat = () => {
    sifirla();
    onKapat();
  };

  const handleDosyaSec = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSeciliDosya(file);
    setYukleniyor(true);

    try {
      if (tip === 'cari') {
        const res = await cariExcelCozumle(file);
        setSonuc(res);
      } else {
        const res = await stokExcelCozumle(file);
        setSonuc(res);
      }
    } catch (err: any) {
      toastEkle(err.message || 'Excel dosyası çözümlenemedi.', 'error');
      setSonuc(null);
    } finally {
      setYukleniyor(false);
    }
  };

  const handleIceAktar = () => {
    if (!sonuc || sonuc.basariliKayitlar.length === 0) return;

    onBasarili(sonuc.basariliKayitlar);
    toastEkle(
      `${sonuc.basariliKayitlar.length} adet ${tip === 'cari' ? 'cari hesap' : 'stok kartı'} başarıyla sisteme aktarıldı.`,
      'success'
    );
    handleKapat();
  };

  if (!acik) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div
        className="w-full max-w-2xl bg-[#0F172A] border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp text-slate-200 flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">{modalBaslik}</h2>
              <p className="text-xs text-slate-400">Toplu Excel veya CSV tablosunu sisteme güvenle yükleyin</p>
            </div>
          </div>
          <button
            onClick={handleKapat}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        {/* İçerik */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Adım 1: Şablon İndirme Bilgi Kartı */}
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                <FileText size={14} />
                Adım 1: Hazır Excel Şablonunu İndirin
              </h4>
              <p className="text-[11px] text-slate-300">
                Sütun yapısının doğru olması için lütfen öncelikle hazırladığımız örnek Excel şablonunu indirin ve doldurun.
              </p>
            </div>
            <button
              onClick={() => ornekSablonIndir(tip)}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shrink-0"
            >
              <Download size={14} />
              Şablonu İndir (.xlsx)
            </button>
          </div>

          {/* Adım 2: Dosya Yükleme Alanı */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Adım 2: Doldurulan Excel Dosyasını Yükleyin
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleDosyaSec}
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/20 hover:border-emerald-500/60 bg-white/[0.02] hover:bg-emerald-500/[0.03] rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
            >
              <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                <UploadCloud size={28} />
              </div>
              <p className="text-xs font-bold text-white">
                {seciliDosya ? seciliDosya.name : 'Dosya seçmek için tıklayın veya sürükleyip bırakın'}
              </p>
              <p className="text-[11px] text-slate-400">Desteklenen formatlar: .xlsx, .xls, .csv</p>
            </div>
          </div>

          {/* Yükleniyor Durumu */}
          {yukleniyor && (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 size={24} className="animate-spin text-emerald-400" />
              <span className="text-xs">Excel verileri okunuyor ve doğrulanıyor...</span>
            </div>
          )}

          {/* Önizleme & Sonuç Özeti */}
          {sonuc && !yukleniyor && (
            <div className="space-y-3 animate-fadeIn">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-emerald-300">
                      {sonuc.basariliKayitlar.length} Kayıt Aktarıma Hazır
                    </div>
                    <div className="text-[10px] text-slate-400">Geçerli format</div>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                  sonuc.hataliKayitlar.length > 0
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-white/[0.02] border-white/10 text-slate-400'
                }`}>
                  <AlertCircle size={18} className={sonuc.hataliKayitlar.length > 0 ? 'text-amber-400 shrink-0' : 'text-slate-500 shrink-0'} />
                  <div>
                    <div className="text-xs font-bold">
                      {sonuc.hataliKayitlar.length} Hatalı / Atlanan Satır
                    </div>
                    <div className="text-[10px] text-slate-400">Zorunlu alan eksikliği</div>
                  </div>
                </div>
              </div>

              {/* Hata Detayları Listesi */}
              {sonuc.hataliKayitlar.length > 0 && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 max-h-32 overflow-y-auto space-y-1 text-[11px] text-red-300">
                  <div className="font-bold mb-1">Uyarı & Hata Raporu:</div>
                  {sonuc.hataliKayitlar.map((h, i) => (
                    <div key={i} className="flex items-start gap-1">
                      <span>• Satır {h.satir}:</span>
                      <span className="text-slate-300">{h.hata}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Aktarılacak İlk 3 Kayıt Önizlemesi */}
              {sonuc.basariliKayitlar.length > 0 && (
                <div className="border border-white/10 rounded-xl overflow-hidden text-xs">
                  <div className="p-2 bg-white/5 font-bold text-slate-300">Örnek Önizleme (İlk 3 Kayıt):</div>
                  <div className="divide-y divide-white/5 bg-white/[0.01]">
                    {sonuc.basariliKayitlar.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="p-2.5 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-white">
                          {tip === 'cari' ? item.unvan : `${item.kod} - ${item.ad}`}
                        </span>
                        <span className="text-slate-400">
                          {tip === 'cari' ? (item.vergiNoTckn || 'Vergi No Yok') : `Stok: ${item.miktar} ${item.birim}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Alt Butonlar */}
        <div className="p-4 bg-black/40 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={handleKapat}
            className="btn-pinatype-outline text-xs py-2 px-4 rounded-xl"
          >
            İptal
          </button>
          <button
            onClick={handleIceAktar}
            disabled={!sonuc || sonuc.basariliKayitlar.length === 0}
            className="btn-pinatype text-xs py-2 px-5 rounded-xl font-bold flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#C71140]/20"
          >
            <CheckCircle2 size={15} />
            <span>{sonuc ? `${sonuc.basariliKayitlar.length} Kaydı İçe Aktar` : 'İçe Aktar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

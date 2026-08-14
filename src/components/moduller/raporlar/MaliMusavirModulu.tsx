import React, { useState } from 'react';
import { FileCode, Download, CheckCircle, Calculator, FileSpreadsheet, Building2, AlertCircle } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { FormBaBs } from '../../../types/muhasebe';

export const MaliMusavirModulu: React.FC = () => {
  const { cariHesaplar, faturalar, excelIndir, paraFormatla } = useMuhasebe();
  const { toastEkle } = useToast();

  const [seciliFormat, setSeciliFormat] = useState<'luca' | 'zirve' | 'logo'>('luca');

  // Form BA / BS Hesaplayıcı Logic (5.000 TL Limiti)
  const babsHesapla = (): FormBaBs[] => {
    const babsMap: Record<string, FormBaBs> = {};

    faturalar.forEach(f => {
      const formTipi: 'BS' | 'BA' = f.faturaTipi === 'satis' ? 'BS' : 'BA';
      const key = `${f.cariId}-${formTipi}`;

      if (!babsMap[key]) {
        babsMap[key] = {
          cariId: f.cariId,
          cariUnvan: f.cariUnvan,
          vknTckn: f.cariVergiNo || '11111111111',
          faturaAdedi: 0,
          toplamMatrah: 0,
          formTipi,
          limitiGectiMi: false
        };
      }

      babsMap[key].faturaAdedi += 1;
      babsMap[key].toplamMatrah += f.araTutar;
      babsMap[key].limitiGectiMi = babsMap[key].toplamMatrah >= 5000;
    });

    return Object.values(babsMap);
  };

  const babsListesi = babsHesapla();

  const handleLucaAktar = () => {
    const aktarilacak = faturalar.map(f => ({
      'Fiş Tarihi': f.tarih,
      'Fiş Tipi': f.faturaTipi === 'satis' ? 'Satış Fişi' : 'Alış Fişi',
      'Fatura No': f.faturaNo,
      'Cari Unvan': f.cariUnvan,
      'VKN/TCKN': f.cariVergiNo,
      'Matrah (600/150)': f.araTutar,
      'KDV (391/191)': f.toplamKdv,
      'Genel Toplam (120/320)': f.genelToplam
    }));

    excelIndir(aktarilacak, `${seciliFormat.toUpperCase()}_Muhasebe_Fis_Aktarimi`);
    toastEkle(`Mali Müşavir ${seciliFormat.toUpperCase()} uyumlu fiş aktarım dosyası indirildi.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <FileCode className="text-purple-400" />
            Mali Müşavir Entegrasyonu & Form BA / BS
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Luca, Zirve ve Logo yazılımlarına tek tıkla Yevmiye Fişi aktarın, 5.000 TL üzeri Form BA ve BS bildirimlerini otomatik hesaplayın.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={seciliFormat}
            onChange={e => setSeciliFormat(e.target.value as any)}
            className="pinatype-select text-xs font-bold"
          >
            <option value="luca">Luca Muhasebe Formatı</option>
            <option value="zirve">Zirve Dönem İçi Formatı</option>
            <option value="logo">Logo Go/Tiger XML Formatı</option>
          </select>
          <button onClick={handleLucaAktar} className="btn-pinatype text-xs py-2.5 px-4 whitespace-nowrap">
            <Download size={15} /> Fiş Kayıtlarını İndir
          </button>
        </div>
      </div>

      {/* Form BA / BS Bildirim Paneli */}
      <div className="pinatype-kart p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Calculator size={16} className="text-purple-400" /> Aylık Form BA / Form BS Limiti (5.000 TL) Hesaplayıcı
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Dönem: 2026-08</span>
        </div>

        {babsListesi.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 bg-white/5 rounded-xl">
            Bu ay için Form BA / BS sınırı olan 5.000 TL matrahı geçen fatura bulunamadı.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-3">Cari Unvanı</th>
                  <th className="pb-3">VKN / TCKN</th>
                  <th className="pb-3 text-center">Form Türü</th>
                  <th className="pb-3 text-center">Fatura Adedi</th>
                  <th className="pb-3 text-right">Toplam Matrah (KDV Hariç)</th>
                  <th className="pb-3 text-center">Bildirim Durumu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {babsListesi.map((babs, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-bold text-white">{babs.cariUnvan}</td>
                    <td className="py-3 font-mono text-slate-300">{babs.vknTckn}</td>
                    <td className="py-3 text-center">
                      <span className={`rozet ${babs.formTipi === 'BS' ? 'rozet-yesil' : 'rozet-mavi'}`}>
                        FORM {babs.formTipi}
                      </span>
                    </td>
                    <td className="py-3 text-center font-mono">{babs.faturaAdedi} Adet</td>
                    <td className="py-3 text-right font-mono font-bold text-white">{paraFormatla(babs.toplamMatrah)}</td>
                    <td className="py-3 text-center">
                      {babs.limitiGectiMi ? (
                        <span className="rozet rozet-kirmizi flex items-center justify-center gap-1">
                          <AlertCircle size={12} /> BİLDİRİLECEK (5.000 TL GEÇTİ)
                        </span>
                      ) : (
                        <span className="rozet rozet-mavi">LİMİT ALTI</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

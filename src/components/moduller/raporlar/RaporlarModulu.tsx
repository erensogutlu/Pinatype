import React, { useState } from 'react';
import {
  PieChart,
  FileSpreadsheet,
  Calendar
} from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';

export const RaporlarModulu: React.FC = () => {
  const { karZararRaporu, kdvRaporu, cariYaslandirmaListesi, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();
  const [aktifRaporSekmesi, setAktifRaporSekmesi] = useState<'kar_zarar' | 'kdv_ozeti' | 'yaslandirma'>('kar_zarar');
  const [donomFiltresi, setDonomFiltresi] = useState<'tum_zamanlar' | 'bu_ay' | 'son_3_ay' | 'bu_yil'>('tum_zamanlar');

  // Dönemsel Çarpan Hesabı (Filtre Simülasyonu)
  const carpan = donomFiltresi === 'bu_ay' ? 0.35 : donomFiltresi === 'son_3_ay' ? 0.75 : 1.0;

  const toplamSatis = karZararRaporu.toplamSatisGeliri * carpan;
  const smm = karZararRaporu.satilanMalinMaliyeti * carpan;
  const brutKar = toplamSatis - smm;
  const giderler = karZararRaporu.faaliyetGiderleri * carpan;
  const netKar = brutKar - giderler;

  const kdv391 = kdvRaporu.hesaplananKdv391 * carpan;
  const kdv191 = kdvRaporu.indirilecekKdv191 * carpan;
  const tevkifat = kdvRaporu.tevkifatKesintisi * carpan;
  const netKdv = kdv391 - kdv191 - tevkifat;

  const handleKarZararExcel = () => {
    const veri = [
      { Kalem: 'Toplam Satış Geliri (Brüt)', Tutar: toplamSatis },
      { Kalem: 'Satılan Malın Maliyeti (SMM)', Tutar: -smm },
      { Kalem: 'BRÜT FAALİYET KARI', Tutar: brutKar },
      { Kalem: 'Genel Yönetim ve Kasa Giderleri', Tutar: -giderler },
      { Kalem: 'NET DÖNEM KARI / ZARARI', Tutar: netKar }
    ];
    excelIndir(veri, 'Kar_Zarar_Mizan_Raporu');
    toastEkle('Kar/Zarar Mizanı Excel dosyası olarak indirildi.', 'success');
  };

  const handleKdvExcel = () => {
    const veri = [
      { 'KDV Kalemi': 'Hesaplanan KDV (391 - Satışlar)', Tutar: kdv391 },
      { 'KDV Kalemi': 'İndirilecek KDV (191 - Alışlar)', Tutar: kdv191 },
      { 'KDV Kalemi': 'Tevkifat Kesinti Toplamı', Tutar: tevkifat },
      { 'KDV Kalemi': 'NET ÖDENECEK KDV / SONRAKİ DÖNEME DEVREDEN', Tutar: netKdv }
    ];
    excelIndir(veri, 'KDV1_Beyanname_Hazirlik_Raporu');
    toastEkle('KDV 1 Beyanname Raporu Excel dosyası olarak indirildi.', 'success');
  };

  const handleYaslandirmaExcel = () => {
    const veri = cariYaslandirmaListesi.map(c => ({
      'Cari Unvanı': c.cariUnvan,
      '0 - 30 Gün Vade': c.gun0_30,
      '31 - 60 Gün Vade': c.gun31_60,
      '61 - 90 Gün Vade': c.gun61_90,
      '90+ Gün Vadesi Geçen': c.gun90Uzeri,
      'Toplam Alacak': c.toplamAlacak
    }));
    excelIndir(veri, 'Cari_Alacak_Yaslandirma_Raporu');
    toastEkle('Cari Yaşlandırma Raporu Excel dosyası olarak indirildi.', 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <PieChart className="text-[#C71140]" />
            Finansal Raporlar & Analitik Merkezi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gelir-Gider Mizanı, Kar/Zarar Tablosu, KDV 1 Beyanname Özeti ve Cari Yaşlandırma.
          </p>
        </div>

        {/* Sekme Seçenekleri */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/[0.04] border border-white/10">
          <button
            onClick={() => setAktifRaporSekmesi('kar_zarar')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              aktifRaporSekmesi === 'kar_zarar'
                ? 'bg-[#C71140] text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Gelir / Kar-Zarar Mizanı
          </button>
          <button
            onClick={() => setAktifRaporSekmesi('kdv_ozeti')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              aktifRaporSekmesi === 'kdv_ozeti'
                ? 'bg-[#C71140] text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            KDV 1 Beyanname Özeti
          </button>
          <button
            onClick={() => setAktifRaporSekmesi('yaslandirma')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              aktifRaporSekmesi === 'yaslandirma'
                ? 'bg-[#C71140] text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cari Yaşlandırma Raporu
          </button>
        </div>
      </div>

      {/* Dönem Filtresi Barı */}
      <div className="pinatype-kart p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Calendar size={16} className="text-[#C71140]" />
          <span>Rapor Dönemi:</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDonomFiltresi('tum_zamanlar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              donomFiltresi === 'tum_zamanlar' ? 'bg-[#C71140] text-white' : 'bg-white/5 text-slate-400'
            }`}
          >
            Tüm Zamanlar
          </button>
          <button
            onClick={() => setDonomFiltresi('bu_ay')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              donomFiltresi === 'bu_ay' ? 'bg-[#C71140] text-white' : 'bg-white/5 text-slate-400'
            }`}
          >
            Bu Ay (Ağustos 2026)
          </button>
          <button
            onClick={() => setDonomFiltresi('son_3_ay')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              donomFiltresi === 'son_3_ay' ? 'bg-[#C71140] text-white' : 'bg-white/5 text-slate-400'
            }`}
          >
            Son 3 Ay (Çeyrek)
          </button>
          <button
            onClick={() => setDonomFiltresi('bu_yil')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              donomFiltresi === 'bu_yil' ? 'bg-[#C71140] text-white' : 'bg-white/5 text-slate-400'
            }`}
          >
            Bu Yıl (2026)
          </button>
        </div>
      </div>

      {/* SEKMELER */}

      {/* 1. GELİR & KAR / ZARAR MİZANI */}
      {aktifRaporSekmesi === 'kar_zarar' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Dönemsel Gelir-Gider & Kar-Zarar Özeti
            </h2>
            <button onClick={handleKarZararExcel} className="btn-ikincil text-xs py-2 px-3">
              <FileSpreadsheet size={15} className="text-emerald-400" />
              Mizanı Excel'e Aktar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="pinatype-kart p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Toplam Satış Gelirleri</span>
              <span className="text-2xl font-black text-emerald-400 block">
                {paraFormatla(toplamSatis)}
              </span>
              <p className="text-[11px] text-slate-500">Kesilen satış faturalarının matrah toplamı.</p>
            </div>

            <div className="pinatype-kart p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Faaliyet & Alış Giderleri</span>
              <span className="text-2xl font-black text-rose-400 block">
                {paraFormatla(smm + giderler)}
              </span>
              <p className="text-[11px] text-slate-500">Alış faturaları ve genel kasa giderleri.</p>
            </div>

            <div className="pinatype-kart p-5 space-y-2 border-[#C71140]/40">
              <span className="text-xs font-bold text-[#C71140] uppercase">Net Dönem Karı</span>
              <span className="text-2xl font-black text-white block">
                {paraFormatla(netKar)}
              </span>
              <p className="text-[11px] text-slate-400">Vergi öncesi net faaliyet karınız.</p>
            </div>
          </div>

          {/* Detaylı Mizan Tablosu */}
          <div className="pinatype-kart p-6 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-white/10 pb-3">
              Ayrıntılı Kar / Zarar Tablosu (P&L Statement)
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center py-2.5 border-b border-white/5">
                <span className="text-sm font-semibold text-slate-300">A. Brüt Satış Gelirleri (600 Hesabı)</span>
                <span className="text-sm font-bold text-emerald-400">{paraFormatla(toplamSatis)}</span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-white/5">
                <span className="text-sm font-semibold text-slate-300">B. Satılan Malın ve Hizmetin Maliyeti (-)</span>
                <span className="text-sm font-bold text-rose-400">-{paraFormatla(smm)}</span>
              </div>
              <div className="flex justify-between items-center py-3 bg-white/[0.03] px-4 rounded-xl font-bold">
                <span className="text-sm text-white">BRÜT FAALİYET KARI</span>
                <span className="text-sm text-emerald-400">{paraFormatla(brutKar)}</span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-white/5">
                <span className="text-sm font-semibold text-slate-300">C. Genel Yönetim & Kasa Giderleri (-)</span>
                <span className="text-sm font-bold text-rose-400">-{paraFormatla(giderler)}</span>
              </div>
              <div className="flex justify-between items-center py-4 bg-[#C71140]/15 px-4 rounded-xl border border-[#C71140]/30 font-black text-base">
                <span className="text-white">NET DÖNEM FAALİYET KARI</span>
                <span className="text-[#C71140]">{paraFormatla(netKar)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. KDV 1 BEYANNAME HAZIRLIK ÖZETİ */}
      {aktifRaporSekmesi === 'kdv_ozeti' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              KDV 1 Beyannamesi Ön Hazırlık Hesabı
            </h2>
            <button onClick={handleKdvExcel} className="btn-ikincil text-xs py-2 px-3">
              <FileSpreadsheet size={15} className="text-emerald-400" />
              KDV Raporunu Excel'e Aktar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="pinatype-kart p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">391 - Hesaplanan KDV (Satış)</span>
              <span className="text-2xl font-black text-emerald-400 block">
                {paraFormatla(kdv391)}
              </span>
              <p className="text-[11px] text-slate-500">Müşterilerden tahsil edilen KDV tutarı.</p>
            </div>

            <div className="pinatype-kart p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">191 - İndirilecek KDV (Alış)</span>
              <span className="text-2xl font-black text-blue-400 block">
                {paraFormatla(kdv191)}
              </span>
              <p className="text-[11px] text-slate-500">Tedarikçilere ödenen indirim KDV tutarı.</p>
            </div>

            <div className="pinatype-kart p-5 space-y-2 border-amber-500/40">
              <span className="text-xs font-bold text-amber-400 uppercase">Ödenecek / Devreden KDV</span>
              <span className="text-2xl font-black text-amber-300 block">
                {paraFormatla(netKdv)}
              </span>
              <p className="text-[11px] text-slate-400">Vergi dairesine ödenecek tahmini KDV borcu.</p>
            </div>
          </div>

          <div className="pinatype-kart p-6 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-white/10 pb-3">
              GİB KDV 1 Beyanname Kalemleri Özeti
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-sm">
                <span className="text-slate-300 font-semibold">1. Matrah Üzerinden Hesaplanan KDV (391)</span>
                <span className="font-bold text-emerald-400">{paraFormatla(kdv391)}</span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-sm">
                <span className="text-slate-300 font-semibold">2. Bu Döneme Ait İndirilecek KDV (191)</span>
                <span className="font-bold text-blue-400">-{paraFormatla(kdv191)}</span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-sm">
                <span className="text-slate-300 font-semibold">3. Kesinti Yapılan Tevkifat KDV Toplamı</span>
                <span className="font-bold text-rose-400">-{paraFormatla(tevkifat)}</span>
              </div>
              <div className="flex justify-between items-center py-3 bg-amber-500/10 px-4 rounded-xl border border-amber-500/20 font-bold text-sm">
                <span className="text-white">NET ÖDENECEK DEVLET KDV BORCU</span>
                <span className="text-amber-400">{paraFormatla(netKdv)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CARİ ALACAK YAŞLANDIRMA ANALİZİ */}
      {aktifRaporSekmesi === 'yaslandirma' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Cari Hesap Alacak Vade Yaşlandırması
            </h2>
            <button onClick={handleYaslandirmaExcel} className="btn-ikincil text-xs py-2 px-3">
              <FileSpreadsheet size={15} className="text-emerald-400" />
              Yaşlandırma Raporunu Excel'e Aktar
            </button>
          </div>

          <div className="pinatype-kart overflow-hidden">
            <div className="overflow-x-auto">
              <table className="pinatype-tablo">
                <thead>
                  <tr>
                    <th>Cari Unvanı</th>
                    <th>0 - 30 Gün</th>
                    <th>31 - 60 Gün</th>
                    <th>61 - 90 Gün</th>
                    <th>90+ Gün (Risk)</th>
                    <th className="text-right">Toplam Alacak</th>
                  </tr>
                </thead>
                <tbody>
                  {cariYaslandirmaListesi.map(c => (
                    <tr key={c.cariId}>
                      <td className="font-bold text-white">{c.cariUnvan}</td>
                      <td className="text-emerald-400 font-semibold">{paraFormatla(c.gun0_30 * carpan)}</td>
                      <td className="text-blue-400 font-semibold">{paraFormatla(c.gun31_60 * carpan)}</td>
                      <td className="text-amber-400 font-semibold">{paraFormatla(c.gun61_90 * carpan)}</td>
                      <td className="text-rose-400 font-bold">{paraFormatla(c.gun90Uzeri * carpan)}</td>
                      <td className="text-right font-black text-white">{paraFormatla(c.toplamAlacak * carpan)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

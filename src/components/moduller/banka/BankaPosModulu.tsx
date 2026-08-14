import React, { useState } from 'react';
import { Landmark, CreditCard, RefreshCw, CheckCircle, ShieldCheck, ArrowUpRight, ArrowDownLeft, Zap, Lock } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { AcikBankaIslem } from '../../../types/muhasebe';

export const BankaPosModulu: React.FC = () => {
  const { acikBankaIslemleri, acikBankaIslemOnayla, sanalPosIslemleri, faturalar, sanalPosOde, paraFormatla } = useMuhasebe();
  const [aktifSekme, setAktifSekme] = useState<'banka' | 'pos'>('banka');
  
  // POS Ödeme Form State
  const [posFaturaId, setPosFaturaId] = useState('');
  const [posKartSahibi, setPosKartSahibi] = useState('');
  const [posKartNo, setPosKartNo] = useState('');
  const [posSonKullanma, setPosSonKullanma] = useState('');
  const [posCvv, setPosCvv] = useState('');
  const [posTaksit, setPosTaksit] = useState(1);
  const [posYukleniyor, setPosYukleniyor] = useState(false);
  const [posBasariMesaji, setPosBasariMesaji] = useState('');

  const bekleyenFaturalar = faturalar.filter(f => f.durum === 'bekliyor' || f.durum === 'gecikmede');
  const seciliFaturaNesnesi = bekleyenFaturalar.find(f => f.id === posFaturaId);

  const handlePosOdeme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posFaturaId || !posKartSahibi || !posKartNo) return;

    setPosYukleniyor(true);
    setTimeout(() => {
      sanalPosOde({
        faturaId: posFaturaId,
        kartSahibi: posKartSahibi,
        taksitSayisi: Number(posTaksit)
      });
      setPosYukleniyor(false);
      setPosBasariMesaji('Kredi kartı tahsilatı başarıyla gerçekleştirildi. Fatura ödendi durumuna geçti!');
      setPosFaturaId('');
      setPosKartSahibi('');
      setPosKartNo('');
      setPosSonKullanma('');
      setPosCvv('');

      setTimeout(() => setPosBasariMesaji(''), 4000);
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık & Sekmeler */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Landmark className="text-[#C71140]" size={28} />
            Açık Bankacılık & Sanal POS Tahsilat
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Banka hesap hareketlerini canlı çekin, havaleleri otomatik işleyin veya müşterilerinizden Sanal POS ile kredi kartıyla anında tahsilat alın.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10 shrink-0">
          <button
            onClick={() => setAktifSekme('banka')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              aktifSekme === 'banka' ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Landmark size={15} /> Canlı Banka Hareketi (PSD2)
          </button>
          <button
            onClick={() => setAktifSekme('pos')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              aktifSekme === 'pos' ? 'bg-[#C71140] text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={15} /> Sanal POS Kredi Kartı Öde
          </button>
        </div>
      </div>

      {aktifSekme === 'banka' ? (
        /* AÇIK BANKACILIK CANLI HESAP HAREKETLERİ */
        <div className="space-y-4">
          <div className="pinatype-kart p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Zap size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Bankacılık Akışı Bağlantısı Aktif</h3>
                <p className="text-xs text-slate-400">Garanti, Akbank, İş Bankası, YKY hesaplarından gelen canlı EFT/Havale bildirimi.</p>
              </div>
            </div>
            <button className="btn-ikincil text-xs flex items-center gap-1.5">
              <RefreshCw size={14} className="animate-spin" /> Kurları & Hareketleri Yenile
            </button>
          </div>

          <div className="pinatype-kart overflow-hidden">
            <div className="overflow-x-auto">
              <table className="pinatype-tablo">
                <thead>
                  <tr>
                    <th>Banka & Hesap IBAN</th>
                    <th>Gönderen / Alıcı Unvan</th>
                    <th>Tarih / Saat</th>
                    <th>Açıklama</th>
                    <th className="text-right">Tutar</th>
                    <th className="text-center">Durum</th>
                    <th className="text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {acikBankaIslemleri.map(b => (
                    <tr key={b.id} className="hover:bg-white/[0.02]">
                      <td>
                        <span className="font-bold text-white block">{b.bankaAdi}</span>
                        <span className="text-[10px] text-slate-400 font-mono block">{b.hesapIban}</span>
                      </td>
                      <td>
                        <span className="font-semibold text-slate-200 block">{b.gonderenAlanUnvan}</span>
                      </td>
                      <td>
                        <span className="text-xs text-slate-300 block">{b.islemTarihi}</span>
                      </td>
                      <td>
                        <span className="text-xs text-slate-400 block max-w-xs truncate">{b.aciklama}</span>
                      </td>
                      <td className="text-right font-extrabold">
                        <span className={`flex items-center justify-end gap-1 ${b.islemTipi === 'gelir' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {b.islemTipi === 'gelir' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                          {paraFormatla(b.tutar)}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className={`rozet ${b.durum === 'islendi' ? 'rozet-yesil' : 'rozet-sari'}`}>
                          {b.durum === 'islendi' ? 'Kasaya İşlendi' : 'Bekliyor'}
                        </span>
                      </td>
                      <td className="text-right">
                        {b.durum === 'bekliyor' ? (
                          <button
                            onClick={() => acikBankaIslemOnayla(b.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1 ml-auto"
                          >
                            <CheckCircle size={14} /> Kasa/Cari'ye İşle
                          </button>
                        ) : (
                          <span className="text-xs text-slate-500 font-mono">Otomatik İşlendi</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* SANAL POS KREDİ KARTI TAHSİLAT MODÜLÜ */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* POS Ödeme Formu */}
          <div className="lg:col-span-1 pinatype-kart p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <CreditCard className="text-[#C71140]" size={20} />
              <h3 className="text-base font-bold text-white">Online POS Tahsilatı Al</h3>
            </div>

            {posBasariMesaji && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center animate-fadeIn">
                {posBasariMesaji}
              </div>
            )}

            <form onSubmit={handlePosOdeme} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tahsil Edilecek Bekleyen Fatura *</label>
                <select
                  required
                  value={posFaturaId}
                  onChange={e => setPosFaturaId(e.target.value)}
                  className="pinatype-input"
                >
                  <option value="">-- Fatura Seçiniz --</option>
                  {bekleyenFaturalar.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.faturaNo} - {f.cariUnvan} ({paraFormatla(f.genelToplam)})
                    </option>
                  ))}
                </select>
              </div>

              {seciliFaturaNesnesi && (
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Fatura Tutarı:</span>
                    <span className="font-bold text-white">{paraFormatla(seciliFaturaNesnesi.genelToplam)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Cari Müşteri:</span>
                    <span className="font-semibold text-slate-200">{seciliFaturaNesnesi.cariUnvan}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Kart Üzerindeki Ad Soyad *</label>
                <input
                  type="text"
                  required
                  placeholder="Ahmet Yılmaz"
                  value={posKartSahibi}
                  onChange={e => setPosKartSahibi(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Kart Numarası *</label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  placeholder="5500 0000 0000 0000"
                  value={posKartNo}
                  onChange={e => setPosKartNo(e.target.value)}
                  className="pinatype-input font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Son Kullanma (AA/YY) *</label>
                  <input
                    type="text"
                    required
                    placeholder="08/28"
                    maxLength={5}
                    value={posSonKullanma}
                    onChange={e => setPosSonKullanma(e.target.value)}
                    className="pinatype-input text-center font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">CVV *</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    placeholder="•••"
                    value={posCvv}
                    onChange={e => setPosCvv(e.target.value)}
                    className="pinatype-input text-center font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Taksit Seçeneği</label>
                <select
                  value={posTaksit}
                  onChange={e => setPosTaksit(Number(e.target.value))}
                  className="pinatype-input"
                >
                  <option value={1}>Tek Çekim (Taksitsiz)</option>
                  <option value={2}>2 Taksit (%0 Vade)</option>
                  <option value={3}>3 Taksit (%0 Vade)</option>
                  <option value={6}>6 Taksit (%1.5 Vade)</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={posYukleniyor}
                  className="w-full btn-pinatype py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  {posYukleniyor ? (
                    'POS İşlemi Yapılıyor...'
                  ) : (
                    <>
                      <Lock size={15} /> 256-Bit SSL İle Tahsil Et
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Geçmiş Sanal POS Tahsilatları Tablosu */}
          <div className="lg:col-span-2 pinatype-kart p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-400" />
                Başarılı Sanal POS Tahsilat Geçmişi
              </h3>
              <span className="text-xs text-slate-400 font-mono">iyzco & Paytr Entegre</span>
            </div>

            <div className="overflow-x-auto">
              <table className="pinatype-tablo">
                <thead>
                  <tr>
                    <th>Ref No / Fatura</th>
                    <th>Cari Unvan / Kart Sahibi</th>
                    <th>Tarih</th>
                    <th className="text-center">Taksit</th>
                    <th className="text-right">Tutar</th>
                    <th className="text-center">Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {sanalPosIslemleri.map(p => (
                    <tr key={p.id}>
                      <td>
                        <span className="font-bold text-white block">{p.referansKodu}</span>
                        <span className="text-[10px] text-slate-400 font-mono block">{p.faturaNo}</span>
                      </td>
                      <td>
                        <span className="font-semibold text-slate-200 block">{p.cariUnvan}</span>
                        <span className="text-[10px] text-slate-400 block">{p.kartSahibi}</span>
                      </td>
                      <td className="text-slate-300 text-xs">{p.tarih}</td>
                      <td className="text-center">
                        <span className="rozet rozet-mavi">{p.taksitSayisi} Taksit</span>
                      </td>
                      <td className="text-right font-extrabold text-emerald-400">
                        {paraFormatla(p.tutar)}
                      </td>
                      <td className="text-center">
                        <span className="rozet rozet-yesil">Başarılı</span>
                      </td>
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

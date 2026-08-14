import React, { useState } from 'react';
import { Users, UserPlus, DollarSign, Wallet, Percent, Award, Download, Search, CheckCircle2, FileText, Trash2 } from 'lucide-react';
import { useMuhasebe } from '../../../context/MuhasebeContext';
import { useToast } from '../../../context/ToastContext';
import { PersonelGorev } from '../../../types/muhasebe';

export const PersonelModulu: React.FC = () => {
  const { personeller, personelEkle, personelSil, personelIslemleri, personelIslemEkle, paraFormatla, excelIndir } = useMuhasebe();
  const { toastEkle } = useToast();
  const [modalPersonelAcik, setModalPersonelAcik] = useState(false);
  const [modalIslemAcik, setModalIslemAcik] = useState(false);

  // Personel Ekle State
  const [adSoyad, setAdSoyad] = useState('');
  const [tckn, setTckn] = useState('');
  const [eposta, setEposta] = useState('');
  const [telefon, setTelefon] = useState('');
  const [gorev, setGorev] = useState<PersonelGorev>('Saha Satış');
  const [maas, setMaas] = useState(35000);
  const [iban, setIban] = useState('');
  const [primOrani, setPrimOrani] = useState(2.5);

  // İşlem State
  const [seciliPersonelId, setSeciliPersonelId] = useState('');
  const [islemTipi, setIslemTipi] = useState<'maas_tahakkuk' | 'avans_odemesi' | 'harcirah' | 'prim'>('avans_odemesi');
  const [islemTutar, setIslemTutar] = useState(5000);
  const [islemAciklama, setIslemAciklama] = useState('');

  const handlePersonelEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adSoyad) return;

    personelEkle({
      adSoyad,
      tckn,
      eposta,
      telefon,
      gorev,
      maas: Number(maas) || 0,
      iban,
      isBaslangicTarihi: new Date().toISOString().split('T')[0],
      primOrani: Number(primOrani) || 0,
      durum: 'aktif'
    });

    setModalPersonelAcik(false);
    setAdSoyad('');
    setTckn('');
    setEposta('');
    setTelefon('');
    setMaas(35000);
    setIban('');
  };

  const handleIslemEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seciliPersonelId || !islemTutar) return;

    personelIslemEkle({
      personelId: seciliPersonelId,
      islemTipi,
      tutar: Number(islemTutar) || 0,
      aciklama: islemAciklama
    });

    setModalIslemAcik(false);
    setSeciliPersonelId('');
    setIslemTutar(5000);
    setIslemAciklama('');
  };

  const toplamMasaHacmi = personeller.reduce((acc, p) => acc + p.maas, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Üst Başlık & İstatistikler */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Users className="text-[#C71140]" size={28} />
            Personel, Maaş Bordro & Prim Yönetimi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Çalışan kartlarını yönetin, maaş tahakkukları, avanslar, harcırah giderleri ve plasiyer satış primlerini takip edin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setModalIslemAcik(true)}
            className="btn-ikincil text-xs flex items-center gap-2"
          >
            <Wallet size={15} /> Avans / Maaş İşlemi
          </button>
          <button
            onClick={() => setModalPersonelAcik(true)}
            className="btn-pinatype text-xs flex items-center gap-2"
          >
            <UserPlus size={16} /> Yeni Personel Kaydet
          </button>
        </div>
      </div>

      {/* İstatistik Özet Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C71140]/15 text-[#C71140] flex items-center justify-center font-bold">
            <Users size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Toplam Aktif Personel</span>
            <span className="text-xl font-extrabold text-white mt-0.5 block">{personeller.length} Kişi</span>
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
            <DollarSign size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Aylık Toplam Maaş Hacmi</span>
            <span className="text-xl font-extrabold text-emerald-400 mt-0.5 block">{paraFormatla(toplamMasaHacmi)}</span>
          </div>
        </div>

        <div className="pinatype-kart p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold">
            <Award size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Plasiyer Satış Primleri</span>
            <span className="text-xl font-extrabold text-blue-400 mt-0.5 block">% Ortalama 3.0 Prim</span>
          </div>
        </div>
      </div>

      {/* Personel Listesi */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Users size={18} className="text-[#C71140]" />
            Şirket Çalışan Kadrosu
          </h3>
          <button onClick={() => excelIndir(personeller, 'Personel_Listesi')} className="btn-ikincil text-xs flex items-center gap-1.5">
            <Download size={14} /> Excel İndir
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="pinatype-tablo">
            <thead>
              <tr>
                <th>Ad Soyad / TCKN</th>
                <th>Görev / Unvan</th>
                <th>İletişim & E-Posta</th>
                <th className="text-right">Aylık Maaş</th>
                <th className="text-center">Prim Oranı</th>
                <th className="text-center">Durum</th>
                <th className="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {personeller.map(p => (
                <tr key={p.id}>
                  <td>
                    <span className="font-bold text-white block">{p.adSoyad}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">TCKN: {p.tckn || 'Girilmedi'}</span>
                  </td>
                  <td>
                    <span className="font-semibold text-slate-200 block">{p.gorev}</span>
                    <span className="text-[10px] text-slate-500 block">Başlangıç: {p.isBaslangicTarihi}</span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-300 block">{p.telefon}</span>
                    <span className="text-[10px] text-slate-400 block">{p.eposta}</span>
                  </td>
                  <td className="text-right font-extrabold text-emerald-400">
                    {paraFormatla(p.maas)}
                  </td>
                  <td className="text-center">
                    <span className="rozet rozet-mavi">%{p.primOrani} Prim</span>
                  </td>
                  <td className="text-center">
                    <span className="rozet rozet-yesil">Aktif Çalışan</span>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center justify-center">
                      <button
                        onClick={() => {
                          personelSil(p.id);
                          toastEkle(`${p.adSoyad} Kaydı Silindi!`, 'success');
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                        title="Personel Sil"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Personel Finans Hareketleri Tablosu */}
      <div className="pinatype-kart p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Wallet size={18} className="text-amber-400" />
            Personel Maaş, Avans ve Harcırah Kayıtları
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="pinatype-tablo text-xs">
            <thead>
              <tr>
                <th>Personel Ad Soyad</th>
                <th>İşlem Tipi</th>
                <th>Tarih</th>
                <th>Açıklama</th>
                <th className="text-right">Tutar</th>
              </tr>
            </thead>
            <tbody>
              {personelIslemleri.map(i => (
                <tr key={i.id}>
                  <td className="font-bold text-white">{i.personelAdSoyad}</td>
                  <td>
                    <span className="rozet rozet-mor capitalize">
                      {i.islemTipi.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="text-slate-300">{i.tarih}</td>
                  <td className="text-slate-400">{i.aciklama}</td>
                  <td className="text-right font-extrabold text-white">{paraFormatla(i.tutar)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* YENİ PERSONEL MODALI */}
      {modalPersonelAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus size={18} className="text-[#C71140]" />
                Yeni Personel Kartı Oluştur
              </h3>
              <button onClick={() => setModalPersonelAcik(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handlePersonelEkle} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Ad Soyad *</label>
                  <input
                    type="text"
                    required
                    placeholder="Selin Yılmaz"
                    value={adSoyad}
                    onChange={e => setAdSoyad(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">TC Kimlik No</label>
                  <input
                    type="text"
                    maxLength={11}
                    placeholder="10000000000"
                    value={tckn}
                    onChange={e => setTckn(e.target.value)}
                    className="pinatype-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">E-Posta Adresi</label>
                  <input
                    type="email"
                    placeholder="selin@pinatype.com"
                    value={eposta}
                    onChange={e => setEposta(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Telefon Numarası</label>
                  <input
                    type="text"
                    placeholder="+90 (5XX) XXX XX XX"
                    value={telefon}
                    onChange={e => setTelefon(e.target.value)}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Görevi</label>
                  <select
                    value={gorev}
                    onChange={e => setGorev(e.target.value as PersonelGorev)}
                    className="pinatype-input"
                  >
                    <option value="Saha Satış">Saha Satış</option>
                    <option value="Muhasebe Uzmanı">Muhasebe Uzmanı</option>
                    <option value="Depo Sorumlusu">Depo Sorumlusu</option>
                    <option value="Yönetici">Yönetici</option>
                    <option value="Teknik Destek">Teknik Destek</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Aylık Maaş (TL)</label>
                  <input
                    type="number"
                    value={maas}
                    onChange={e => setMaas(Number(e.target.value))}
                    className="pinatype-input"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Satış Primi (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={primOrani}
                    onChange={e => setPrimOrani(Number(e.target.value))}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Maaş IBAN Numarası</label>
                <input
                  type="text"
                  placeholder="TR00 0000 0000 0000 0000 0000 00"
                  value={iban}
                  onChange={e => setIban(e.target.value)}
                  className="pinatype-input font-mono uppercase"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setModalPersonelAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  Personeli Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AVANS / MAAŞ İŞLEMİ MODALI */}
      {modalIslemAcik && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pinatype-kart w-full max-w-lg p-6 space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Wallet size={18} className="text-amber-400" />
                Personel Avans / Maaş Finans Kaydı
              </h3>
              <button onClick={() => setModalIslemAcik(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleIslemEkle} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Personel Seçiniz *</label>
                <select
                  required
                  value={seciliPersonelId}
                  onChange={e => setSeciliPersonelId(e.target.value)}
                  className="pinatype-input"
                >
                  <option value="">-- Personel Seçin --</option>
                  {personeller.map(p => (
                    <option key={p.id} value={p.id}>{p.adSoyad} ({p.gorev})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">İşlem Tipi *</label>
                  <select
                    value={islemTipi}
                    onChange={e => setIslemTipi(e.target.value as any)}
                    className="pinatype-input"
                  >
                    <option value="avans_odemesi">Maaş Avansı Ödemesi</option>
                    <option value="maas_tahakkuk">Aylık Maaş Tahakkuku</option>
                    <option value="harcirah">Saha Harcırah / Masraf</option>
                    <option value="prim">Satış Primi Hakediş</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Tutar (TL) *</label>
                  <input
                    type="number"
                    required
                    value={islemTutar}
                    onChange={e => setIslemTutar(Number(e.target.value))}
                    className="pinatype-input"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Açıklama</label>
                <input
                  type="text"
                  placeholder="Örn: Müşteri ziyareti taksi & yemek masrafı"
                  value={islemAciklama}
                  onChange={e => setIslemAciklama(e.target.value)}
                  className="pinatype-input"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setModalIslemAcik(false)} className="btn-ikincil text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-pinatype text-xs">
                  Kaydı Kasaya İşle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

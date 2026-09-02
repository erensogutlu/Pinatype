import React from 'react';
import {
  LayoutDashboard,
  Users,
  Wallet,
  FileText,
  Package,
  Settings,
  X,
  ChevronRight,
  CreditCard,
  PieChart,
  Truck,
  FileSpreadsheet,
  LogOut,
  Inbox,
  Landmark,
  Warehouse,
  UserCheck,
  FileCheck,
  ShieldCheck,
  ShoppingBag,
  FileCode,
  GitBranch,
  ScanBarcode,
  DollarSign,
  Factory,
  Target,
  Repeat,
  UserX
} from 'lucide-react';
import { Logo } from './Logo';
import { useMuhasebe } from '../../context/MuhasebeContext';

interface SidebarProps {
  mobilAcik: boolean;
  setMobilAcik: (acik: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobilAcik, setMobilAcik }) => {
  const { aktifSekme, setAktifSekme, aktifKullanici, oturumKapats } = useMuhasebe();

  const tumMenuler = [
    { id: 'dashboard', baslik: 'Genel Bakış (Dashboard)', ikon: LayoutDashboard, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'cari', baslik: 'Cari Hesap Yönetimi', ikon: Users, roller: ['yonetici', 'muhasebeci'] },
    { id: 'kasa', baslik: 'Kasa & Banka Takibi', ikon: Wallet, roller: ['yonetici', 'muhasebeci'] },
    { id: 'fatura', baslik: 'Satış Faturaları', ikon: FileText, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'gib-entegrator', baslik: 'GİB e-Fatura Entegratörü', ikon: ShieldCheck, roller: ['yonetici', 'muhasebeci'] },
    { id: 'gelen-faturalar', baslik: 'Gelen e-Faturalar (GİB)', ikon: Inbox, roller: ['yonetici', 'muhasebeci'] },
    { id: 'banka-pos', baslik: 'Açık Bankacılık & POS', ikon: Landmark, roller: ['yonetici', 'muhasebeci'] },
    { id: 'pazaryeri', baslik: 'E-Ticaret Pazaryerleri', ikon: ShoppingBag, roller: ['yonetici', 'muhasebeci'] },
    { id: 'kargo', baslik: 'Canlı Kargo Entegrasyonu', ikon: Truck, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'abonelik', baslik: 'Otomatik Abonelik Faturası', ikon: Repeat, roller: ['yonetici', 'muhasebeci'] },
    { id: 'teklif', baslik: 'Teklif & Siparişler', ikon: FileSpreadsheet, roller: ['yonetici', 'muhasebeci'] },
    { id: 'irsaliye', baslik: 'e-İrsaliye Sevkiyat', ikon: Truck, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'cek', baslik: 'Çek ve Senet Takibi', ikon: CreditCard, roller: ['yonetici', 'muhasebeci'] },
    { id: 'stok', baslik: 'Stok Yönetimi', ikon: Package, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'uretim', baslik: 'Üretim & İmalat (BOM)', ikon: Factory, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'barkod-pos', baslik: 'Barkodlu Hızlı POS Satış', ikon: ScanBarcode, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'depo', baslik: 'Çoklu Depo Yönetimi', ikon: Warehouse, roller: ['yonetici', 'muhasebeci', 'depo'] },
    { id: 'personel', baslik: 'Personel & Bordro', ikon: UserCheck, roller: ['yonetici', 'muhasebeci'] },
    { id: 'mutabakat', baslik: 'Cari Bakiye Mutabakatı', ikon: FileCheck, roller: ['yonetici', 'muhasebeci'] },
    { id: 'mali-musavir', baslik: 'Mali Müşavir & BA/BS', ikon: FileCode, roller: ['yonetici', 'muhasebeci'] },
    { id: 'kur-farki', baslik: 'Döviz Kur Farkı Faturası', ikon: DollarSign, roller: ['yonetici', 'muhasebeci'] },
    { id: 'masraf-merkezi', baslik: 'Proje & Masraf Merkezleri', ikon: Target, roller: ['yonetici', 'muhasebeci'] },
    { id: 'demirbas', baslik: 'Demirbaş & Amortisman', ikon: Landmark, roller: ['yonetici', 'muhasebeci'] },
    { id: 'sube-yetki', baslik: 'Şube, Yetki & Audit Log', ikon: GitBranch, roller: ['yonetici'] },
    { id: 'kvkk', baslik: 'KVKK Veri Anonimleştirme', ikon: UserX, roller: ['yonetici'] },
    { id: 'raporlar', baslik: 'Finansal Raporlar', ikon: PieChart, roller: ['yonetici', 'muhasebeci'] },
    { id: 'ayarlar', baslik: 'Firma Ayarları', ikon: Settings, roller: ['yonetici'] }
  ];

  const izinliMenuler = tumMenuler.filter(m =>
    !aktifKullanici || m.roller.includes(aktifKullanici.rol)
  );

  const handleSekmeSec = (id: string) => {
    setAktifSekme(id);
    setMobilAcik(false);
  };

  return (
    <>
      {mobilAcik && (
        <div
          onClick={() => setMobilAcik(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden animate-fadeIn"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 h-full h-[100dvh] bg-[#0A0E17]/95 backdrop-blur-xl border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobilAcik ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between shrink-0 gap-2">
          <div className="flex items-center min-w-0">
            <Logo size="sm" />
          </div>
          <button
            onClick={() => setMobilAcik(false)}
            title="Menüyü Kapat"
            className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 shrink-0 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Menu Items */}
        <nav className="p-3 space-y-1 overflow-y-auto flex-1 min-h-0 custom-scrollbar">
          {izinliMenuler.map(menu => {
            const Ikon = menu.ikon;
            const aktif = aktifSekme === menu.id;

            return (
              <button
                key={menu.id}
                onClick={() => handleSekmeSec(menu.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-xs transition-all ${
                  aktif
                    ? 'bg-gradient-to-r from-[#C71140] to-[#9E0D33] text-white shadow-lg shadow-[#C71140]/25 font-bold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Ikon size={16} className={`shrink-0 ${aktif ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{menu.baslik}</span>
                </div>
                {aktif && <ChevronRight size={14} className="text-white/80 shrink-0" />}
              </button>
            );
          })}
        </nav>

        {/* Footer Profile */}
        <div className="p-3 border-t border-white/10 shrink-0 bg-[#0A0E17]/95 sidebar-footer z-10">
          {aktifKullanici && (
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 sidebar-footer-card flex items-center justify-between">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${aktifKullanici.avatarColor} flex items-center justify-center text-white font-bold text-[10px] shrink-0`}>
                  {aktifKullanici.adSoyad.charAt(0)}
                </div>
                <div className="truncate text-left">
                  <span className="text-xs font-bold text-slate-200 block truncate">{aktifKullanici.adSoyad}</span>
                  <span className="text-[10px] text-slate-400 block truncate font-medium">{aktifKullanici.unvan}</span>
                </div>
              </div>

              <button
                onClick={oturumKapats}
                title="Oturumu Kapat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all shrink-0"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

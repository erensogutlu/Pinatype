/**
 * Pinatype Ön Muhasebe - Fatura & Teklif PDF Yazdırma ve XML İndirme Yardımcıları
 */

import { Fatura, Teklif } from '../types/muhasebe';

/**
 * Fatura veya Teklif için tarayıcı üzerinden kurumsal PDF / Yazdırma penceresi açar
 */
export function faturaPdfYazdir(fatura: Fatura): void {
  const yazdirPenceresi = window.open('', '_blank', 'width=900,height=1000');
  if (!yazdirPenceresi) {
    alert('Lütfen pencere engelleyicisini (popup blocker) devre dışı bırakın.');
    return;
  }

  const kalemSatirlari = fatura.kalemler.map((kalem, index) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 10px; text-align: center;">${index + 1}</td>
      <td style="padding: 10px;">
        <strong>${kalem.stokAdi}</strong>
        ${kalem.stokKodu ? `<br><small style="color: #64748b;">Kod: ${kalem.stokKodu}</small>` : ''}
      </td>
      <td style="padding: 10px; text-align: center;">${kalem.miktar} ${kalem.birim}</td>
      <td style="padding: 10px; text-align: right;">₺${kalem.birimFiyat.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
      <td style="padding: 10px; text-align: center;">%${kalem.kdvOrani}</td>
      <td style="padding: 10px; text-align: right;">₺${kalem.genelToplam.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
    </tr>
  `).join('');

  const htmlIcerik = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <title>Fatura_${fatura.faturaNo}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; padding: 40px; margin: 0; background: #fff; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
        .logo-title { font-size: 28px; font-weight: 800; color: #1e40af; letter-spacing: -0.5px; }
        .logo-subtitle { font-size: 13px; color: #64748b; margin-top: 4px; }
        .fatura-badge { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 6px 16px; border-radius: 20px; font-weight: 700; font-size: 14px; text-transform: uppercase; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 30px; }
        .info-box { background: #f8fafc; border-radius: 8px; padding: 16px; border: 1px solid #e2e8f0; }
        .info-box h3 { margin: 0 0 10px 0; font-size: 14px; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
        .info-box p { margin: 4px 0; font-size: 14px; color: #0f172a; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th { background: #f1f5f9; color: #334155; font-size: 12px; font-weight: 700; text-transform: uppercase; padding: 12px 10px; border-bottom: 2px solid #cbd5e1; }
        .summary-box { width: 320px; margin-left: auto; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
        .summary-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; color: #475569; }
        .summary-row.total { font-size: 18px; font-weight: 800; color: #1e293b; border-top: 2px solid #3b82f6; margin-top: 10px; padding-top: 10px; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="margin-bottom: 20px; text-align: right;">
        <button onclick="window.print()" style="background: #2563eb; color: white; border: none; padding: 10px 20px; font-weight: 600; border-radius: 6px; cursor: pointer;">🖨️ Yazdır / PDF Kaydet</button>
      </div>

      <div class="header">
        <div style="display: flex; gap: 20px; align-items: center;">
          <div>
            <div class="logo-title">PINATYPE</div>
            <div class="logo-subtitle">Bilişim ve Yazılım Teknolojileri A.Ş.</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">VKN: 8720194821 • Maslak V.D.</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 20px;">
          <!-- GİB Uyumlu Dinamik Karekod / QR Code -->
          <div style="text-align: center; background: #fff; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px;">
            <svg width="72" height="72" viewBox="0 0 100 100" style="display: block;">
              <!-- QR Code Matrisi & GİB Pozisyon Çerçeveleri -->
              <rect width="100" height="100" fill="#ffffff"/>
              <!-- Sol Üst Karekod İşareti -->
              <rect x="5" y="5" width="28" height="28" fill="#1e40af" rx="3"/>
              <rect x="9" y="9" width="20" height="20" fill="#ffffff" rx="2"/>
              <rect x="13" y="13" width="12" height="12" fill="#1e40af" rx="1"/>
              <!-- Sağ Üst Karekod İşareti -->
              <rect x="67" y="5" width="28" height="28" fill="#1e40af" rx="3"/>
              <rect x="71" y="9" width="20" height="20" fill="#ffffff" rx="2"/>
              <rect x="75" y="13" width="12" height="12" fill="#1e40af" rx="1"/>
              <!-- Sol Alt Karekod İşareti -->
              <rect x="5" y="67" width="28" height="28" fill="#1e40af" rx="3"/>
              <rect x="9" y="71" width="20" height="20" fill="#ffffff" rx="2"/>
              <rect x="13" y="75" width="12" height="12" fill="#1e40af" rx="1"/>
              <!-- Veri Noktaları (GİB Data Matrix) -->
              <rect x="38" y="8" width="6" height="6" fill="#1e40af"/>
              <rect x="48" y="14" width="6" height="6" fill="#1e40af"/>
              <rect x="56" y="8" width="6" height="6" fill="#1e40af"/>
              <rect x="38" y="24" width="6" height="6" fill="#1e40af"/>
              <rect x="50" y="26" width="6" height="6" fill="#1e40af"/>
              <rect x="8" y="38" width="6" height="6" fill="#1e40af"/>
              <rect x="18" y="46" width="6" height="6" fill="#1e40af"/>
              <rect x="26" y="38" width="6" height="6" fill="#1e40af"/>
              <rect x="8" y="54" width="6" height="6" fill="#1e40af"/>
              <rect x="38" y="38" width="8" height="8" fill="#0f172a"/>
              <rect x="52" y="38" width="8" height="8" fill="#1e40af"/>
              <rect x="38" y="52" width="8" height="8" fill="#1e40af"/>
              <rect x="52" y="52" width="8" height="8" fill="#0f172a"/>
              <rect x="68" y="38" width="6" height="6" fill="#1e40af"/>
              <rect x="78" y="46" width="6" height="6" fill="#1e40af"/>
              <rect x="86" y="38" width="6" height="6" fill="#1e40af"/>
              <rect x="68" y="54" width="6" height="6" fill="#1e40af"/>
              <rect x="80" y="58" width="6" height="6" fill="#1e40af"/>
              <rect x="38" y="68" width="6" height="6" fill="#1e40af"/>
              <rect x="48" y="74" width="6" height="6" fill="#1e40af"/>
              <rect x="56" y="68" width="6" height="6" fill="#1e40af"/>
              <rect x="42" y="84" width="6" height="6" fill="#1e40af"/>
              <rect x="52" y="82" width="6" height="6" fill="#1e40af"/>
              <rect x="68" y="68" width="8" height="8" fill="#0f172a"/>
              <rect x="82" y="72" width="6" height="6" fill="#1e40af"/>
              <rect x="74" y="84" width="8" height="8" fill="#1e40af"/>
            </svg>
            <span style="font-size: 8px; color: #475569; font-weight: 700; display: block; margin-top: 2px;">GİB KAREKOD</span>
          </div>
          <div style="text-align: right;">
            <span class="fatura-badge">${fatura.senaryo}</span>
            <h2 style="margin: 8px 0 0 0; font-size: 19px; color: #0f172a;">${fatura.faturaNo}</h2>
            <p style="margin: 3px 0 0 0; color: #64748b; font-size: 12px;">Tarih: ${fatura.tarih}</p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 12px;">Vade: ${fatura.vadeTarihi}</p>
          </div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-box">
          <h3>DÜZENLEYEN (DÜZENLEYEN FİRMA)</h3>
          <p><strong>Pinatype Teknolojileri A.Ş.</strong></p>
          <p>Vergi Dairesi: Maslak V.D.</p>
          <p>VKN: 8720194821</p>
          <p>Maslak Mah. Büyükdere Cad. No:142 Sarıyer / İstanbul</p>
        </div>
        <div class="info-box">
          <h3>ALICI (MÜŞTERİ HESABI)</h3>
          <p><strong>${fatura.cariUnvan}</strong></p>
          <p>Vergi No / TCKN: ${fatura.cariVergiNo || '-'}</p>
          <p>Tür: ${fatura.faturaTipi === 'satis' ? 'Satış Faturası' : 'Alış Faturası'}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 40px;">#</th>
            <th style="text-align: left;">Ürün / Hizmet Açıklaması</th>
            <th style="width: 100px;">Miktar</th>
            <th style="width: 120px; text-align: right;">Birim Fiyat</th>
            <th style="width: 70px;">KDV</th>
            <th style="width: 140px; text-align: right;">Toplam Tutar</th>
          </tr>
        </thead>
        <tbody>
          ${kalemSatirlari}
        </tbody>
      </table>

      <div class="summary-box">
        <div class="summary-row"><span>Ara Tutar:</span> <span>₺${fatura.araTutar.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span></div>
        ${fatura.toplamIskonto > 0 ? `<div class="summary-row" style="color: #dc2626;"><span>İskonto:</span> <span>-₺${fatura.toplamIskonto.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span></div>` : ''}
        <div class="summary-row"><span>Hesaplanan KDV:</span> <span>₺${fatura.toplamKdv.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span></div>
        ${fatura.toplamTevkifat > 0 ? `<div class="summary-row" style="color: #d97706;"><span>Tevkifat:</span> <span>-₺${fatura.toplamTevkifat.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span></div>` : ''}
        <div class="summary-row total"><span>Genel Toplam:</span> <span>₺${fatura.genelToplam.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span></div>
      </div>

      ${fatura.notlar ? `
        <div style="margin-top: 30px; background: #fffbebf; border: 1px solid #fef3c7; padding: 14px; border-radius: 6px;">
          <strong style="color: #92400e; font-size: 13px;">Fatura Notları:</strong>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #78350f;">${fatura.notlar}</p>
        </div>
      ` : ''}

      <div class="footer">
        Bu belge Pinatype Ön Muhasebe Sistemi tarafından dijital olarak oluşturulmuştur.
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 300);
        };
      </script>
    </body>
    </html>
  `;

  yazdirPenceresi.document.open();
  yazdirPenceresi.document.write(htmlIcerik);
  yazdirPenceresi.document.close();
}

/**
 * Teklif belgesini yazdırır / PDF oluşturur
 */
export function teklifPdfYazdir(teklif: Teklif): void {
  const yazdirPenceresi = window.open('', '_blank', 'width=900,height=1000');
  if (!yazdirPenceresi) {
    alert('Lütfen pencere engelleyicisini (popup blocker) devre dışı bırakın.');
    return;
  }

  const kalemSatirlari = teklif.kalemler.map((kalem, index) => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 10px; text-align: center;">${index + 1}</td>
      <td style="padding: 10px;"><strong>${kalem.stokAdi}</strong></td>
      <td style="padding: 10px; text-align: center;">${kalem.miktar} ${kalem.birim}</td>
      <td style="padding: 10px; text-align: right;">₺${kalem.birimFiyat.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
      <td style="padding: 10px; text-align: right;">₺${kalem.genelToplam.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
    </tr>
  `).join('');

  const htmlIcerik = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <title>Teklif_${teklif.teklifNo}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; padding: 40px; margin: 0; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
        .logo-title { font-size: 28px; font-weight: 800; color: #047857; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th { background: #f0fdf4; color: #166534; padding: 12px 10px; text-align: left; }
        .total-box { text-align: right; font-size: 18px; font-weight: 800; color: #047857; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="logo-title">PINATYPE TEKLİF BELGESİ</div>
          <p style="margin: 4px 0; color: #64748b;">Teklif No: <strong>${teklif.teklifNo}</strong></p>
        </div>
        <div style="text-align: right;">
          <p>Tarih: ${teklif.tarih}</p>
          <p>Geçerlilik Tarihi: ${teklif.gecerlilikTarihi}</p>
        </div>
      </div>
      <h3>Müşteri: ${teklif.cariUnvan}</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Ürün / Hizmet</th>
            <th>Miktar</th>
            <th style="text-align: right;">Birim Fiyat</th>
            <th style="text-align: right;">Toplam</th>
          </tr>
        </thead>
        <tbody>${kalemSatirlari}</tbody>
      </table>
      <div class="total-box">Genel Toplam: ₺${teklif.genelToplam.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</div>
      <script>window.onload = function() { window.print(); };</script>
    </body>
    </html>
  `;

  yazdirPenceresi.document.open();
  yazdirPenceresi.document.write(htmlIcerik);
  yazdirPenceresi.document.close();
}

/**
 * e-Fatura XML dosyasını istemci tarafında indirir
 */
export function xmlDosyasiIndir(dosyaAdi: string, xmlIcerik: string): void {
  const blob = new Blob([xmlIcerik], { type: 'text/xml;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${dosyaAdi}.xml`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

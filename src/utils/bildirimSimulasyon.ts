/**
 * Pinatype Ön Muhasebe - NetGSM SMS & WhatsApp Paylaşım Simülatörü
 */

export function smsGonderSimuleEt(telefon: string, mesaj: string): Promise<{ success: boolean; mesajId: string }> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        mesajId: `SMS-${Math.floor(100000 + Math.random() * 900000)}`
      });
    }, 500);
  });
}

export function whatsAppPdfPaylasLink(telefon: string, mesaj: string): string {
  const temizTel = telefon.replace(/\D/g, '');
  return `https://api.whatsapp.com/send?phone=${temizTel}&text=${encodeURIComponent(mesaj)}`;
}

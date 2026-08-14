import { useState, useEffect, useCallback } from 'react';

/**
 * Form taslaklarını sessionStorage üzerinde güvenli bir şekilde saklayan
 * ve kaza ile kapanma durumlarında geri yükleme imkanı tanıyan özel hook.
 * 
 * @param taslakAnahtari Benzersiz form taslak anahtarı (örn: 'fatura_olustur_taslak')
 * @param baslangicDegeri Formun ilk boş durumu
 */
export function useFormTaslak<T extends object>(taslakAnahtari: string, baslangicDegeri: T) {
  const [formVerisi, setFormVerisi] = useState<T>(() => {
    try {
      const kayitli = sessionStorage.getItem(taslakAnahtari);
      if (kayitli) {
        return JSON.parse(kayitli);
      }
    } catch {
      // sessionStorage erişim hatası durumunda varsayılana dön
    }
    return baslangicDegeri;
  });

  const [taslakMevcut, setTaslakMevcut] = useState<boolean>(() => {
    try {
      return !!sessionStorage.getItem(taslakAnahtari);
    } catch {
      return false;
    }
  });

  // Form verisi değiştikçe sessionStorage'a otomatik kaydet (debounce olmadan anlık)
  const guncelle = useCallback((yeniVeri: T | ((onceki: T) => T)) => {
    setFormVerisi(prev => {
      const hesaplanan = typeof yeniVeri === 'function' ? (yeniVeri as (onceki: T) => T)(prev) : yeniVeri;
      try {
        sessionStorage.setItem(taslakAnahtari, JSON.stringify(hesaplanan));
        setTaslakMevcut(true);
      } catch {
        // depolama doluysa sessizce geç
      }
      return hesaplanan;
    });
  }, [taslakAnahtari]);

  // Taslağı temizle (örn: Form başarıyla kaydedildiğinde)
  const taslagiTemizle = useCallback(() => {
    try {
      sessionStorage.removeItem(taslakAnahtari);
      setTaslakMevcut(false);
      setFormVerisi(baslangicDegeri);
    } catch {
      // hata durumunda sessiz kal
    }
  }, [taslakAnahtari, baslangicDegeri]);

  // Taslağı sıfırla ama form state'ini koru/değiştir
  const taslagiYukle = useCallback(() => {
    try {
      const kayitli = sessionStorage.getItem(taslakAnahtari);
      if (kayitli) {
        setFormVerisi(JSON.parse(kayitli));
        return true;
      }
    } catch {
      // hata
    }
    return false;
  }, [taslakAnahtari]);

  return {
    formVerisi,
    setFormVerisi: guncelle,
    taslakMevcut,
    taslagiTemizle,
    taslagiYukle
  };
}

# Paymore Telemetry & Payment Monitoring Dashboard Task

Paymore Telemetry & Payment Monitoring için mock data ile çalışan bir dashboard prototipi tasarlamanı ve geliştirmeni istiyoruz.

## Amaç

Sahadaki POS cihazlarının telemetry durumunu ve ödeme işlem performansını operasyon ekibinin kolayca takip edebilmesini sağlamak.

## Dashboard'da Bulunması Gereken Bilgiler

- Cihaz online/offline durumu
- Batarya ve network bilgisi
- Cihaz sağlık durumu
- Bugünkü toplam işlem adedi
- Bugünkü toplam işlem tutarı
- Başarılı / başarısız işlem oranı
- İade / iptal sayısı
- En sık ödeme hata kodları
- Merchant ve cihaz bazlı ödeme performansı

## Beklenen Ekranlar

1. **Genel Dashboard**
2. **Cihaz Listesi**
3. **Payment Transactions Sayfası**
4. **Cihaz Detay Sayfası**
5. **Kritik Uyarılar Alanı**

## Teknik Kapsam

- Backend entegrasyonu beklenmiyor. **Mock data** yeterlidir.
- **React + Tailwind CSS** (Next.js tercih edilir) kullanılabilir.

## Önemli Beklenti

UI sade, modern, responsive ve operasyonel kullanıma uygun olmalı. `Critical`, `Warning`, `Healthy`, `Success`, `Failed` gibi durumlar görsel olarak net ayrışmalıdır.

## Teslim Edilecekler

- Çalışan frontend prototipi
- Mock data dosyaları
- Kısa açıklama dokümanı
- UX kararlarını anlatan 5-6 maddelik not

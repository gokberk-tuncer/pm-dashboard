# Paymore Dashboard - Beklenen Ekranlar ve Detaylar

Bu doküman, Paymore Telemetry & Payment Monitoring Dashboard prototipinde yer alması beklenen ekranları, veri alanlarını, filtreleri ve teknik beklentileri açıklamaktadır.

---

## Beklenen Ekranlar

### 1. Genel Dashboard
Bu ekranda hem cihaz hem ödeme özet kartları yer almalıdır.

#### Telemetry Kartları
- Toplam cihaz sayısı
- Online cihaz sayısı
- Offline cihaz sayısı
- Kritik durumda olan cihaz sayısı
- Ortalama batarya seviyesi
- Son 24 saatte hata alan cihaz sayısı

#### Payment Kartları
- Bugünkü toplam işlem adedi
- Bugünkü toplam başarılı işlem adedi
- Bugünkü başarısız işlem adedi
- Toplam işlem tutarı
- Ortalama işlem tutarı
- Ödeme başarı oranı
- İade / iptal işlem sayısı
- Son 1 saatte başarısız işlem artışı

#### Örnek Kart Değerleri
| Metrik | Değer |
| :--- | :--- |
| **Total Volume Today** | ₺842,350 |
| **Success Rate** | 96.8% |
| **Failed Transactions** | 128 |
| **Average Ticket Size** | ₺427.50 |
| **Refund Count** | 14 |
| **Critical Devices** | 7 |

---

### 2. Payment Overview Alanı
Dashboard içinde ödeme performansını gösteren grafikler bulunmalıdır:
- Saatlik işlem hacmi grafiği
- Başarılı / başarısız işlem dağılımı
- Ödeme yöntemlerine göre dağılım:
  - *Credit Card*
  - *Debit Card*
  - *QR Payment*
  - *NFC / Contactless*
  - *Cash / Other*
- Merchant bazlı işlem hacmi
- En sık alınan ödeme hata kodları:
  - `INSUFFICIENT_FUNDS`
  - `DO_NOT_HONOR`
  - `BANK_TIMEOUT`
  - `CARD_DECLINED`
  - `QR_EXPIRED`
  - `INVALID_PIN`
  - `REVERSAL_FAILED`

---

### 3. Cihaz Listesi
Cihazlar tablo veya card-list şeklinde gösterilmelidir. Her cihaz için aşağıdaki bilgiler yer almalıdır:
- **Device ID**
- **Merchant adı**
- **Son bağlantı zamanı**
- **Network durumu**
- **Battery seviyesi**
- **App versiyonu**
- **Son hata kodu**
- **Genel sağlık durumu**
- **Bugünkü işlem adedi**
- **Bugünkü işlem tutarı**
- **Başarı oranı**
- **Son ödeme zamanı**

#### Örnek Tablo Kolon Yapısı
| Device ID | Merchant | Status | Battery | App Version | Today Txn | Today Volume | Success Rate | Last Payment | Health |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| PMR-1001 | Demo Market | Online | 87% | 1.4.2 | 184 | ₺87,250.75 | 98.7% | 2026-06-08 12:42 | Healthy |

#### Filtreleme Alanları
- Health status (Sağlık durumu)
- Online / Offline durumu
- Merchant adına göre arama
- App versiyonu
- Başarı oranı düşük cihazlar
- Bugün işlem almayan cihazlar
- Son 1 saatte ödeme hatası alan cihazlar

---

### 4. Payment Transactions Sayfası
Bu sayfa tüm ödeme işlemlerini listelemelidir. Her işlem için:
- **Transaction ID**
- **Device ID**
- **Merchant adı**
- **İşlem zamanı**
- **İşlem tutarı & Para birimi**
- **Ödeme yöntemi**
- **İşlem tipi** (`Sale`, `Refund`, `Void`, `Reversal`, `PreAuth`)
- **İşlem durumu** (`Success`, `Failed`, `Pending`, `Reversed`)
- **Response code** & **Response message**
- **Auth code**
- **RRN**
- **Masked PAN**
- **Installment count**

#### Örnek Tablo Yapısı
| Txn ID | Time | Merchant | Device | Type | Method | Amount | Status | Resp Code | RRN |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TXN-20260608-000001 | 12:42 | Demo Market | PMR-1001 | Sale | Credit Card | ₺485.75 | Success | 00 | 615912384001 |

#### Filtreler
- Tarih aralığı
- Merchant
- Device ID
- İşlem durumu
- İşlem tipi
- Ödeme yöntemi
- Minimum / maksimum tutar
- Response code
- Sadece başarısız işlemler

---

### 5. Cihaz Detay Sayfası
Bir cihaza tıklandığında detay ekranı açılmalıdır. Bu ekranda hem cihaz hem ödeme detayları gösterilmelidir.

#### Cihaz Bilgileri
- Device ID, Merchant adı, Serial number, App version, Firmware version, Last seen, Network status, Battery level, Health status.

#### Telemetry Detayları
- Battery grafiği
- Network sinyal grafiği
- Connection loss timeline
- Restart event timeline
- Son 10 cihaz hata logu

#### Payment Detayları
- Bugünkü işlem adedi & toplam işlem tutarı
- Başarı oranı & başarısız işlem sayısı
- Son 10 ödeme işlemi & son 10 ödeme hatası
- En sık response code dağılımı

---

### 6. Merchant Detay Sayfası (Bonus)
Merchant bazlı ödeme ve cihaz performansı gösterilmelidir.
- Merchant adı
- Toplam cihaz sayısı & Online cihaz sayısı
- Bugünkü işlem adedi & Bugünkü toplam ciro
- Başarı oranı
- En çok hata alan cihazlar & En yüksek hacimli cihazlar
- Son işlemler
- Sık görülen response code’lar

---

### 7. Alert / Uyarı Alanı
Dashboard üzerinde kritik uyarılar için ayrı bir bölüm olmalıdır.

#### Örnek Uyarılar
- *Device PMR-1003 has been offline for 45 minutes.*
- *Merchant City Cafe has a transaction failure rate above 15%.*
- *Device PMR-2210 battery level is below 10%.*
- *BANK_TIMEOUT errors increased by 32% in the last 1 hour.*
- *QR_EXPIRED failures are high for Merchant Demo Market.*
- *Device PMR-1008 has no transactions today.*

#### Alert Severity Seviyeleri
- `Critical` (Kritik)
- `Warning` (Uyarı)
- `Info` (Bilgi)

---

## Mock Data Örnekleri

### Device Telemetry Mock Data (`devices.json`)
```json
[
  {
    "deviceId": "PMR-1001",
    "serialNumber": "WP43605Q33000101",
    "merchantName": "Demo Market",
    "lastSeen": "2026-06-08T12:45:00",
    "networkStatus": "Online",
    "batteryLevel": 87,
    "appVersion": "1.4.2",
    "firmwareVersion": "2.1.0",
    "lastErrorCode": null,
    "healthStatus": "Healthy",
    "todayTransactionCount": 184,
    "todayTransactionVolume": 87250.75,
    "transactionSuccessRate": 98.7,
    "lastPaymentTime": "2026-06-08T12:42:00"
  },
  {
    "deviceId": "PMR-1002",
    "serialNumber": "WP43605Q33000102",
    "merchantName": "City Cafe",
    "lastSeen": "2026-06-08T11:10:00",
    "networkStatus": "Weak Signal",
    "batteryLevel": 22,
    "appVersion": "1.3.8",
    "firmwareVersion": "2.0.5",
    "lastErrorCode": "BANK_TIMEOUT",
    "healthStatus": "Warning",
    "todayTransactionCount": 96,
    "todayTransactionVolume": 32140.50,
    "transactionSuccessRate": 91.4,
    "lastPaymentTime": "2026-06-08T11:08:00"
  },
  {
    "deviceId": "PMR-1003",
    "serialNumber": "WP43605Q33000103",
    "merchantName": "Fast Shop",
    "lastSeen": "2026-06-08T09:30:00",
    "networkStatus": "Offline",
    "batteryLevel": 8,
    "appVersion": "1.3.8",
    "firmwareVersion": "2.0.5",
    "lastErrorCode": "CONNECTION_LOST",
    "healthStatus": "Critical",
    "todayTransactionCount": 42,
    "todayTransactionVolume": 9450.00,
    "transactionSuccessRate": 72.1,
    "lastPaymentTime": "2026-06-08T09:12:00"
  }
]
```

### Payment Transaction Mock Data (`transactions.json`)
```json
[
  {
    "transactionId": "TXN-20260608-000001",
    "deviceId": "PMR-1001",
    "merchantName": "Demo Market",
    "transactionTime": "2026-06-08T12:42:00",
    "amount": 485.75,
    "currency": "TRY",
    "paymentMethod": "Credit Card",
    "transactionType": "Sale",
    "status": "Success",
    "responseCode": "00",
    "responseMessage": "Approved",
    "authCode": "A19382",
    "rrn": "615912384001",
    "maskedPan": "5400 **** **** 1234",
    "installmentCount": 1
  },
  {
    "transactionId": "TXN-20260608-000002",
    "deviceId": "PMR-1002",
    "merchantName": "City Cafe",
    "transactionTime": "2026-06-08T11:08:00",
    "amount": 215.00,
    "currency": "TRY",
    "paymentMethod": "Debit Card",
    "transactionType": "Sale",
    "status": "Failed",
    "responseCode": "91",
    "responseMessage": "Issuer or switch inoperative",
    "authCode": null,
    "rrn": "615912384002",
    "maskedPan": "4543 **** **** 8891",
    "installmentCount": 1
  },
  {
    "transactionId": "TXN-20260608-000003",
    "deviceId": "PMR-1003",
    "merchantName": "Fast Shop",
    "transactionTime": "2026-06-08T09:12:00",
    "amount": 1280.00,
    "currency": "TRY",
    "paymentMethod": "QR Payment",
    "transactionType": "Sale",
    "status": "Failed",
    "responseCode": "QR_EXPIRED",
    "responseMessage": "QR code expired",
    "authCode": null,
    "rrn": null,
    "maskedPan": null,
    "installmentCount": 0
  }
]
```

---

## Teknik Beklentiler

- **Teknoloji Tercihi:** Next.js + Tailwind CSS (Tercihen pnpm/npm)
- **Mock Veri Yapısı:** Mock veriler ayrı dosyalarda tutulmalıdır:
  - `devices.json`
  - `transactions.json`
  - `alerts.json`
- **Mimari:** Temiz component yapısı, responsive arayüz.
- **Filtreleme:** Tüm filtreleme ve arama işlemleri frontend tarafında (client-side) çalışmalıdır.
- **Grafikler:** Recharts veya benzeri hafif bir kütüphane kullanılmalıdır.
- **Ekstra Detaylar:** Tablolarda sıralama (sorting), işlem detay modalı (transaction detail modal) ve durum geçişleri eklenmelidir.

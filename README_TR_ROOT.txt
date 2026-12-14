TERMOVEX 1.4.66 güncellemesi:
- Hizmet Tamamlandı işlemi servis kaydını aynı işlemde aktif listeden kaldırıp doğrudan Hizmeti Tamamlananlar Arşivi'ne taşır.
- Ana sayfa Hızlı İşlemler kısayolu tam adıyla Teknik Servis Formu olarak gösterilir.
- Vaillant ecoTEC pure VMW 236/7-2 ve VMW 286/7-2 için üretici montaj/bakım kılavuzundan 32 model-özel arıza kodu eklenir.

TERMOVEX 1.4.64 - Güncelleme notları

Parça fiyatı bul bölümü üstte, stok yönetimi aşağıda. Fiyat etiketi Servis fiyatı olarak değiştirildi. Randevularda KDV %20 seçeneği otomatik hesaplanır; manuel hesaplama düğmesi kaldırıldı. Süresi geçen randevular arşivlenir ve aktif listeden çıkarılır. Arşiv düğmesi tarih aralığının solundadır. Usta atama alanı Not alanının üstündedir.

TERMOVEX 1.4.27 – STOK YÖNETİMİ VE TEDARİKÇİ FİYAT TAKİBİ

Bu kaynak paketi Android Studio ile açılabilen TERMOVEX projesini ve önceki sürümdeki Cloudflare senkronizasyon dosyalarını içerir.

Öne çıkanlar:
- Stok girişi tek bir açılır “Yeni Stok Girişi” alanına alındı.
- İşletmenin gerçek stok miktarı tedarikçi fiyat kataloğundan ayrıldı.
- Kombi genleşme tankı fiyat listesi marka/model bazında gösterilir.
- Fiyat Güncelleme alanında kaynak site açılır; kontrol edilen yeni fiyat ürün satırından kaydedilir.
- Fiyat değişiklikleri eski/yeni fiyat ve tarih bilgisiyle geçmişe yazılır.
- Tedarikçi fiyatı otomatik çekilmez; kaynak site kontrolü ve kullanıcı onayı gerekir.
- Mevcut işletme kayıtları korunur.

Uygulama sürümü: 1.4.27 (versionCode 167)
APK bu ortamda derlenmemiştir. Kaynak projeyi Android Studio ile açıp derleyebilirsiniz.

TERMOVEX 1.4.93 – ANA TABLET + USTA MOBİL APK
- Sürüm kodu 232 / sürüm adı 1.4.93.
- İki ayrı APK varyantı üretilir: Ana tablet (com.termovex.pro) ve Usta (com.termovex.pro.usta).
- Usta APK ilk açılışta 0000 PIN'ini kabul eder; ardından en az 6 karakterli kişisel cihaz şifresi belirletir.
- Usta ilk kurulumunda ana tabletten alınan TVXNET1 işletme bağlantı kodu bir kez girilir ve Android güvenli tercihlerinde saklanır.
- Ana tablet ve usta telefonu, girişten sonra Cloudflare HTTPS aracısı üzerinden çift yönlü ve uçtan uca şifreli eşitlemeyi otomatik başlatır.
- Uygulama açık ve internet erişimi varken yaklaşık 60 saniyede bir; uygulama yeniden görünür olduğunda ve internet geri geldiğinde tekrar eşitleme yapılır.
- Uygulama tamamen kapalıyken anlık arka plan eşitlemesi garanti edilmez. Bu sürüm WorkManager ile kapalı uygulama arka plan eşitlemesi yapmaz.
- Usta APK ayrı Android paket kimliği kullanır; ana tablet uygulamasının mevcut kurulum verisi ve yönetici şifresi etkilenmez.
- Personel cihazına eşitlenen veri kopyası halen işletme verisinin tamamını içerir; mevcut ekran/işlem izinleri kayıt bazında veri izolasyonu değildir. Bağlantı kodu yalnızca güvenilen personele verilmelidir.

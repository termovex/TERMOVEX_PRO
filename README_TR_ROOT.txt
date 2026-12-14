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

TERMOVEX 1.4.93 – ESKİ ORTAK SENKRONİZASYON YÖNTEMİ (1.4.94 İLE DEĞİŞTİRİLDİ)
- Sürüm kodu 232 / sürüm adı 1.4.93.
- İki ayrı APK varyantı üretilir: Ana tablet (com.termovex.pro) ve Usta (com.termovex.pro.usta).
- Usta APK ilk açılışta 0000 PIN'ini kabul eder; ardından en az 6 karakterli kişisel cihaz şifresi belirletir.
- Bu eski yöntemde Usta cihazına ortak işletme bağlantı kodu giriliyordu. 1.4.94 sürümünde bu yöntem kaldırılmıştır.
- Ana tablet ve usta telefonu, girişten sonra Cloudflare HTTPS aracısı üzerinden çift yönlü ve uçtan uca şifreli eşitlemeyi otomatik başlatır.
- Uygulama açık ve internet erişimi varken yaklaşık 60 saniyede bir; uygulama yeniden görünür olduğunda ve internet geri geldiğinde tekrar eşitleme yapılır.
- Uygulama tamamen kapalıyken anlık arka plan eşitlemesi garanti edilmez. Bu sürüm WorkManager ile kapalı uygulama arka plan eşitlemesi yapmaz.
- Usta APK ayrı Android paket kimliği kullanır; ana tablet uygulamasının mevcut kurulum verisi ve yönetici şifresi etkilenmez.
- 1.4.93 sürümünde personel cihazına işletme verisinin tamamı aktarılabiliyordu. Bu nedenle 1.4.93 Usta APK artık kullanılmamalıdır; 1.4.94 ile kişiye özel veri alanı kullanılır.


TERMOVEX 1.4.94 – PERSONEL BAZLI AYRI SENKRONİZASYON
- Sürüm kodu 233 / sürüm adı 1.4.94.
- Her personel için ayrı Cloudflare Durable Object odası, erişim anahtarı ve AES-GCM şifreleme anahtarı oluşturulur.
- Ana tablet, her personelin kendi odasına yalnızca adına atanmış servis ve randevu kayıtlarını gönderir.
- Usta APK ilk açılışında eski ortak işletme bağlantı profilini ve eski yerel veri kopyasını temizler; kişisel davet kodu ile yeniden eşleşir.
- Usta cihazı finans, banka, stok, diğer personel ve şirket genel ayar kayıtlarını yerel veritabanında tutmaz.
- Ana tablet personel odalarındaki usta kayıtlarını tekrar alır ve ana veritabanıyla birleştirir.
- Her personele özel bağlantı kodu Personel Yetki ve Ata kartından oluşturulabilir ve WhatsApp ile gönderilebilir.
- Worker aynı /sync/{roomId} uç noktasını kullanır; her personel için ayrı roomId üretildiğinden Worker kaynak kodu değişikliği gerekmez.


TERMOVEX 1.4.95 – PERSONEL ODA KAPSAMI VE ANA CİHAZ KODU GÜVENLİĞİ
- Sürüm kodu 234 / sürüm adı 1.4.95.
- Cloudflare Worker `company` ve `staff` oda kapsamlarını birbirinden ayırır; aynı oda iki farklı kapsamla kullanılamaz.
- Eski kapsam etiketi olmayan senkronizasyon odaları güvenlik için reddedilir; personel bağlantı kodları yeniden üretilip telefonlarda yeniden eşleştirilmelidir.
- Ana cihaz kodunu değiştirme işlemi iki aşamalı onay ister ve eski oda için sunucu iptal isteği gönderir. Yerel şirket verileri silinmez.
- Usta APK ilk açılışta eski yerel şirket veritabanı önbelleğini bir defaya mahsus temizler; ana tablet verileri etkilenmez.
- Cloudflare Worker yeniden deploy edilmeden yeni oda kapsamı ve iptal korumaları devreye girmez.
- APK bu geliştirme ortamında derlenmemiştir; GitHub Actions ile iki varyantın derlenmesi doğrulanmalıdır.


TERMOVEX 1.4.97 – MERKEZİ PERSONEL GİRİŞİ (GELİŞTİRME SÜRÜMÜ)
- Sürüm kodu 236 / sürüm adı 1.4.97.
- Ana tablet personel kartında kullanıcı adı, şifre özeti, bölüm/işlem yetkileri ve kişisel senkronizasyon profili Cloudflare personel dizinine kaydedilir.
- Usta APK açılışında ana cihaz PIN'i veya bağlantı kodu istemek yerine merkezi personel kullanıcı adı/şifre ekranını gösterir.
- Başarılı personel girişi kişiye özel senkronizasyon profilini telefona otomatik kaydeder.
- İlk geçişte Usta APK'nın eski yerel veritabanı önbelleği bir defa temizlenir; ana tabletin verileri etkilenmez.
- Bu sürüm kaynak kodu aşamasındadır. GitHub Actions ile tablet/usta APK derlemesi ve iki cihazda gerçek giriş/senkronizasyon testi yapılmadan canlı kullanıma hazır sayılmamalıdır.


TERMOVEX 1.4.98 – PERSONEL HESAP AKTİF/PASİF
- Personel Yetki ve Bağlantı kartına Hesap aktif anahtarı eklendi.
- Pasif hesapların sunucu üzerinden personel girişi reddedilir; yeniden aktif edilince giriş izni açılır.
- Worker kayıt işlemi aktif durumunu saklar. Cloudflare Worker yeniden deploy edilmelidir.
- APK sürümü 1.4.98 / versionCode 237.


TERMOVEX 1.4.104 – INTERNET KODUYLA USTA EŞLEŞTİRME
- Usta giriş ekranına “ANA TABLET KODUYLA BAĞLAN” seçeneği eklendi.
- Ana tablette Personel Yetki ve Bağlantı bölümünden ilgili usta için “Personele özel internet kodu oluştur / yenile” işlemini yapın.
- Ardından “Bağlantı kodunu kopyala” veya “WhatsApp ile ustaya gönder” ile yalnızca ilgili ustaya iletin.
- Usta telefonunda yeni APK'yı açıp “ANA TABLET KODUYLA BAĞLAN” düğmesine basar ve kodu yapıştırır.
- Usta cihazı aynı Cloudflare Worker üzerinden kendi şifreli personel alanına bağlanır; ilk eşitlemede personel oturumu uzak paketteki tek personel hesabından çözülür.
- Kod uzun ömürlü özel bağlantı anahtarıdır; tek kullanımlık 6 haneli kod değildir. Şifre gibi korunmalı, başka ustalarla paylaşılmamalı ve şüpheli durumda ana tabletten yenilenmelidir.
- Ana tabletin önce internet bağlantısı üzerinden personel odasına veri göndermiş olması gerekir.

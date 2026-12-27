TERMOVEX 1.4.95 TEMELİ – USTA İLK KURULUM / KİŞİSEL GİRİŞ GÜNCELLEMESİ

Bu paket, 1.4.95 kaynak projesi temel alınarak yalnızca Usta APK'sının ilk kurulum ve giriş akışını değiştirir.
- Ana tablet uygulaması mevcut index.html dosyasını kullanır; tablet giriş ekranı ve yönetici şifresi akışı değiştirilmemiştir. Personel kodu gönderme mesajındaki açıklama yalnızca yeni ilk-açılış ekranını tarif edecek şekilde güncellenmiştir.
- Usta APK'sı ayrı index_usta.html dosyasını yükler. İlk açılışta yönetici PIN'i/şifresi istemez.
- İlk ekranda Usta kendi en az 6 karakterli kişisel şifresini iki kez girerek oluşturur. Ana tabletin yönetici PIN'i/şifresi istenmez.
- Şifre kaydedildikten sonra ikinci ekranda ana tabletin Personel Yetki ve Ata bölümünden gönderilen kişisel TVXNET1 kodu girilir.
- Kodun geçerli sayılması için Cloudflare odasında ana tablet tarafından yayımlanmış, aynı personele ait şifreli personel verisi bulunmalıdır. Ana tablette kod üretildikten sonra internet senkronizasyonu çalıştırılmalıdır. Kod doğrulanmadan Usta programı açılmaz.
- Eşleştirme sonrası sonraki açılışlarda bağlantı kodu tekrar sorulmaz; Android özel alanında PBKDF2 hash olarak saklanan kişisel şifre istenir.
- Girişten sonra kişiye özel yetkiler ve atanmış servis/randevu kayıtları hemen eşitlenir; uygulama açıkken yaklaşık 60 saniyede bir, uygulama yeniden görünür olduğunda ve internet geri geldiğinde tekrar eşitlenir.
- Usta cihazındaki kişisel şifre ana tabletin yönetici şifresi değildir ve ana personel hesabındaki mevcut yetki/şifre kaydını değiştirmez.
- Cloudflare Worker kaynak kodu değiştirilmedi; 1.4.95 oda kapsamı koruması zaten yayındaysa bu güncelleme için yeniden deploy gerekmez.

APK üretimi: Android Studio veya GitHub Actions ile yalnızca Usta varyantını `gradle clean assembleUstaDebug` komutuyla derleyin.
- Usta APK: app/build/outputs/apk/usta/debug/app-usta-debug.apk
- Ana tablet varyantı ve giriş dosyası bu iş akışında derlenmez/değiştirilmez.

Kaynak proje temel sürümü 1.4.95'tir. Yalnızca Usta varyantının versionCode değeri 250'ye yükseltilmiştir; bu, 1.4.109'un 248 kodlu ve önceki 1.4.95 denemesinin 249 kodlu Usta APK'larının üzerine güncellemeye izin verir. Daha yüksek versionCode ile kurulmuş bir APK üzerine kurulumu garanti etmez. Tablet varyantının sürüm kodu/adı 1.4.95/234 olarak korunur.
DİKKAT: Bu paket 1.4.95 kaynak ağacını esas alır; 1.4.96–1.4.109 arasındaki diğer geliştirmeleri içermez. versionCode artışı yalnızca Android'in kurulum sürüm kontrolünü aşar, veri uyumluluğunu garanti etmez. Mevcut 1.4.109 Usta cihazına kurmadan önce mutlaka yedek alın ve önce yedekli test cihazında doğrulayın.

------------------------------------------------------------
ÖNCEKİ SÜRÜMLERİN TARİHÇESİ
------------------------------------------------------------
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


GÜNCEL AKIŞ DÜZELTMESİ – USTA ŞİFRE ÖNCE (versionCode 250)
- İlk Usta açılışında: kişisel şifre oluşturma ekranı.
- Şifre oluşturulunca: ana tabletin gönderdiği kişisel bağlantı kodu ekranı.
- Cloudflare personel kaydı doğrulanınca: Usta programı açılır.
- Eşleştirme sonrası her açılışta: yalnızca ustanın kişisel şifresi.
- Ana tabletin giriş doğrulaması ve yönetici şifre kodu değiştirilmedi. index.html içinde yalnızca WhatsApp bağlantı açıklaması yeni akışla uyumlu hale getirildi.
- Usta APK için GitHub Actions iş akışı: .github/workflows/build-apk.yml (TERMOVEX 1.4.95 Usta Şifre Önce APK Build); artifact: termovex-1.4.95-usta-sifre-once-apk; komut: gradle clean assembleUstaDebug.

TERMOVEX INTERNET SENKRONIZASYON SUNUCUSU (Cloudflare Worker + Durable Object)
================================================================================

Bu klasör, farklı operatörlerin mobil internetindeki telefonların aynı Wi-Fi ağına ihtiyaç duymadan veri eşitlemesi için gereken çevrim içi HTTPS aracısını içerir. Telefon ve tabletler Worker adresine HTTPS ile bağlanır. Sunucu, her cihazın gönderdiği GZIP ile sıkıştırılıp AES-GCM ile şifrelenmiş veri kopyasını saklar; müşteri/servis verilerinin şifresini çözemez. Şifreleme anahtarı işletme bağlantı kodunun içinde kalır ve sunucuya gönderilmez.

ÖNEMLİ TEKNİK GEREKSİNİM
------------------------
Mobil operatör internetinde cihazlar çoğunlukla CGNAT arkasındadır. Bir telefonun IP adresine diğer telefondan doğrudan bağlanmak genellikle mümkün değildir. IETF, CGN'nin birden fazla aboneyi aynı IPv4 adresi arkasında topladığını ve abonelerin bu NAT üzerinde kontrolünün sınırlı olduğunu açıklar. Bu yüzden internette erişilebilir bir HTTPS sunucusu/relay gerekir. Bu proje Cloudflare Workers + SQLite Durable Objects kullanır. 10 Aralık 2026 itibarıyla Workers Free 100.000 istek/gün; SQLite Durable Objects Free 100.000 istek/gün ve hesap genelinde 5 GB depolama kotası içerir. Ücretsiz kota aşılırsa ilgili işlemler durabilir; kotalar ve plan koşulları değişebilir.

MEVCUT YAYINLANMIŞ SUNUCU
-----------------------------
TERMOVEX Worker daha önce yayınlanmıştır: https://termovex-sync.tolcaytetikel.workers.dev
Normal uygulama kurulumu için tekrar deploy gerekmez. Aşağıdaki deploy adımları yalnızca Worker kodu bilinçli olarak değiştirilip yeni bir sunucu yayını yapılacaksa kullanılmalıdır.

İSTEĞE BAĞLI YENİDEN YAYINLAMA
-----------------------------
Gerekli olanlar: ücretsiz Cloudflare hesabı, bilgisayarda Node.js ve internet bağlantısı.

1) Bu cloudflare-sync klasörünü bilgisayara çıkarın.
2) Bu klasörde PowerShell/Terminal açın.
3) Şu komutları sırayla çalıştırın:

   npx wrangler@latest login
   npx wrangler@latest deploy

4) İlk komutta tarayıcı açılır; Cloudflare hesabınıza giriş yapıp erişimi onaylayın.
5) Deploy tamamlanınca terminal `https://termovex-sync.<hesap>.workers.dev` benzeri bir adres verir. Bu sizin özel sunucu adresinizdir.
6) Mevcut yayın için adres https://termovex-sync.tolcaytetikel.workers.dev şeklindedir. Aynı HTTPS sunucu adresi ana tablette ve personel telefonlarında kullanılır; ancak her personelin oda/erişim/şifreleme kodu birbirinden farklıdır.

UYGULAMA CİHAZLARINI EŞLEŞTİRME (TERMOVEX 1.4.94)
-----------------------------------------------
1) Ana tablette Ayarlar > Personel Yetki ve Ata bölümünden personel kaydını açın. Önce personelin şifresini ve görebileceği bölümleri kaydedin.
2) Aynı personel kartında “Personele özel bağlantı kodu oluştur” düğmesine basın. Her personel için farklı bir roomId, erişim anahtarı ve AES-GCM şifreleme anahtarı oluşturulur.
3) “WhatsApp ile gönder” düğmesiyle yalnızca ilgili personele ait kodu gönderin. Ana işletme bağlantı kodunu personele vermeyin.
4) Usta APK'da ilk açılış PIN'i 0000'dır; ilk kurulumda kendi cihaz şifresini belirler. Ardından Ayarlar > Personel Bağlantısı bölümünde kendisine gönderilen kişisel kodu kaydedip “Şimdi internet üzerinden senkronize et” düğmesine basar.
5) İlk eşitlemede personel hesabı ve yalnızca kendisine atanmış servis/randevu kayıtları gelir; ardından personel şifresiyle giriş yapılır.
6) Ana tablet ana işletme verisini kendi odasında tutar. Her personel odasına yalnızca o ustanın kayıtları gönderilir; usta cihazından gelen değişiklikler ana sisteme geri alınır.
7) Ana tablet ve Usta APK açık ve internete bağlıyken yaklaşık 60 saniyede bir eşitleme yapar. Uygulama tamamen kapalıyken anlık eşitleme garanti edilmez.

VERİ AKIŞI VE GÜVENLİK
----------------------
- İstemci veriyi Android cihazın içinde GZIP ile sıkıştırıp AES-256-GCM ile şifreler. Sunucu sadece şifreli veri metnini ve bağlantıyı yetkilendiren erişim anahtarını alır; şifreleme anahtarı sunucuya gönderilmez.
- Her personelin ayrı roomId, erişim anahtarı ve şifreleme anahtarı vardır. Bir personelin kodu diğer personelin odasına veya ana işletme odasına erişim sağlamaz.
- Ana tablet yalnızca personelin adına atanmış servis ve randevu kayıtlarını o kişinin odasına gönderir. Finans, banka, stok, diğer personel ve şirket genel ayarları personel paketine dahil edilmez.
- Usta APK ilk çalıştırmada eski ortak işletme profilini ve eski yerel veri kopyasını temizler; yeni kişisel davet koduyla yeniden eşleşir.
- Her personel kodunu yalnızca ilgili kişiyle paylaşın. Kod iptal edilmek istenirse yeni bir kod oluşturup eski kodu artık paylaşmayın; oda anahtarı değişimi için yönetici desteği gerekir.
- Düzenli olarak ana tablette Ayarlar > Veri yedeği bölümünden ayrıca JSON yedeği oluşturun. Bulut eşitleme, bağımsız yedeğin yerine geçmez.
- Cloudflare hesabı ve Worker URL'si işletme sahibinin kontrolünde olmalıdır. Worker kodunu üçüncü kişilerle paylaşmadan önce inceleyin.

SORUN GİDERME
-------------
- `connection_code_invalid`: Cihazlardaki bağlantı kodu aynı değil; ana cihazdaki tam kodu yeniden içe aktarın.
- `device_limit_reached`: Oda başına en fazla 8 cihaz desteklenir.
- `encrypted_payload_too_large_or_invalid`: Sıkıştırılmış/şifreli cihaz verisi 6 MiB sınırını aşıyor. Büyük gömülü görseller aktarım sınırını doldurabilir; önce gereksiz/çok büyük görsel eklerini azaltın ve uygulama içinden yedek alın.
- Bağlantı hatası: Sunucu URL'sinin `https://` ile başladığını ve Worker deploy işleminin tamamlandığını kontrol edin.

Bu TERMOVEX Worker daha önce kullanıcının Cloudflare hesabında yayınlanmıştır. Mevcut sürümde tekrar yayınlama yapılmaz; mevcut Worker adresi kullanılır.

1.4.94 OTOMATİK PERSONEL BAZLI EŞİTLEME
---------------------------------
- Ana tablet ve Usta APK ayrı varyantlardır. Ana tablet paketi com.termovex.pro, Usta paketi com.termovex.pro.usta kimliğini kullanır.
- Usta APK ilk kurulumunda 0000 PIN'i kabul eder, sonra kendi cihaz şifresini belirletir ve yalnızca kendisine özel TVXNET1 personel bağlantı kodunu ister.
- Ana tablet her personel odasını ayrı ayrı eşitler; Usta cihazı yalnızca kendi personel odasına bağlanır. Uygulama açık ve internet erişimi varken yaklaşık 60 saniyede bir çalışır.
- Uygulama yeniden ön plana geldiğinde ve internet bağlantısı geri geldiğinde de eşitleme tetiklenir.
- Uygulama tamamen kapalıyken veya Android tarafından durdurulmuşken anlık eşitleme garanti edilmez. Yeni kayıtların iki cihaza ulaşması için cihazlarda uygulama zaman zaman açılmalı ve internete bağlı olmalıdır.
- 1.4.93 sürümü WorkManager tabanlı kapalı uygulama arka plan eşitlemesi içermez.

YENİ PERSONEL İZOLASYONU VE KOD YENİLEME (1.4.95)
-------------------------------------------------
Bu sürümde senkronizasyon odaları `company` (ana işletme) veya `staff` (tek personel) kapsamıyla kilitlenir. Aynı oda daha sonra diğer kapsamla kullanılamaz. Eski sürümlerde oluşturulmuş ve kapsam bilgisi bulunmayan odalar, yanlışlıkla eski şirket verisini personele açmamak için `legacy_room_requires_new_pairing` yanıtıyla durdurulur.

Güncelleme sırası:
1) Bu klasörün içindeki Worker kodunu kendi Cloudflare hesabınızda yeniden yayınlayın: `npx wrangler@latest deploy`.
2) Ana tablette yeni uygulamayı açın. Personel Yetki ve Bağlantı ekranından her personel için yeni kişisel bağlantı kodu oluşturun. Eski personel kodlarını tekrar kullanmayın.
3) Ana tabletin internet senkronizasyon panelinde “Ana cihaz kodunu değiştir” düğmesini kullanın. İki aşamalı onaydan sonra eski ana oda iptal edilir ve yeni ana cihaz kodu oluşturulur. Şirketin yerel kayıtları silinmez.
4) Ana tablet ve her Usta telefonunda yeni uygulama sürümünü kurun. Usta telefonunda ilgili personele ait yeni kişisel kodu kaydedip eşitleme yapın.
5) Her Usta telefonu yalnızca kendisine ait `staff` odasını kullanmalıdır. Ana işletme kodunu hiçbir Usta telefonuna vermeyin.

Usta APK ilk kez 1.4.95 ile açıldığında önceki sürümden kalmış yerel şirket verisi önbelleği bir defaya mahsus temizlenir. Bu işlem yalnızca Usta APK'nın yerel web veritabanına uygulanır; ana tablet veritabanına dokunmaz. Eski personel odaları otomatik taşınmaz; her personel için yeni kodla eşleştirme gerekir.

Not: Worker oda kapsamını ve eski kod iptalini sunucu tarafında uygular; fakat sunucu AES-GCM ile şifrelenmiş veri içeriğini okuyamaz. Ana tabletin personel odasına gönderdiği içeriğin personel bazında daraltılması uygulama tarafındaki `tvxBuildStaffScopedData` işleviyle yapılır. Bu nedenle yeni sürümde yalnızca ana tablet üzerinden üretilmiş kişisel personel kodları kullanılmalıdır.


1.4.96 PERSONEL HESAP SERVİSİ - BACKEND İLK AŞAMA
------------------------------------------------
Bu kaynakta TERMOVEX_STAFF adlı yeni Durable Object personel dizini eklendi. Worker uçları:
- POST /staff/login : kullanıcı adı ve personel şifresini sunucuda PBKDF2-HMAC-SHA256 (120.000 tur) ile doğrular; aktif hesap için personel profilini ve kişisel TVXNET1 bağlantı kodunu döndürür.
- POST /staff/register : yalnızca ana işletme odasının erişim anahtarıyla doğrulanan ana tablet üzerinden hesap kaydı yapar.
- POST /staff/revoke : aynı yönetici doğrulamasıyla personel hesabını pasifleştirir.

ÖNEMLİ: Bu 1.4.96 paketi backend servislerinin ilk kodlama aşamasıdır. Android ana tablet arayüzünün /staff/register ve /staff/revoke çağrılarına, Usta APK giriş ekranının da /staff/login çağrısına bağlanması henüz tamamlanmamıştır. Bu nedenle bu ZIP tek başına üç aşamalı giriş sorununu çözmüş veya kullanıma hazır personel girişi sağlamış değildir. Uygulama entegrasyonu ve gerçek cihaz testi tamamlanmadan bu Worker sürümünü canlı sisteme deploy etmeyin.


1.4.97 MERKEZİ PERSONEL GİRİŞİ
--------------------------------
Bu sürüm /staff/register ve /staff/login uç noktalarını kullanır. Ana tablet personel hesabını ana oda erişim anahtarıyla yetkilendirerek kaydeder. Usta uygulaması kullanıcı adı/şifreyle giriş yapar; sunucu personel için kayıtlı şifre özetini doğrular ve yalnızca o personele ait şifreli senkronizasyon profilini döndürür. Worker kaynak kodu değiştiği için bu sürümün APK'ları kullanılmadan önce cloudflare-sync klasöründen `npx wrangler@latest deploy` yapılmalıdır.

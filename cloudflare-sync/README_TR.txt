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

UYGULAMA CİHAZLARINI EŞLEŞTİRME (TERMOVEX 1.4.95 USTA İLK KURULUM GÜNCELLEMESİ)
-----------------------------------------------
1) Ana tablette Ayarlar > Personel Yetki ve Ata bölümünden personel kaydını açın. Önce personelin şifresini ve görebileceği bölümleri kaydedin.
2) Aynı personel kartında “Personele özel bağlantı kodu oluştur” düğmesine basın. Her personel için farklı bir roomId, erişim anahtarı ve AES-GCM şifreleme anahtarı oluşturulur.
3) “WhatsApp ile gönder” düğmesiyle yalnızca ilgili personele ait kodu gönderin. Ana işletme bağlantı kodunu personele vermeyin.
4) Ana tablette personel kodunu oluşturduktan sonra “Şimdi internet üzerinden senkronize et” işlemini çalıştırın. Böylece kişiye özel personel odası sunucuya yayımlanır.
5) Usta APK ilk açılışta lacivert Termovex ekranında kendisine verilen kişisel TVXNET1 kodunu girer. Uygulama, kodun ana tablet tarafından yayımlanan aynı personel odasına ait olduğunu internet üzerinden doğrular.
6) Doğrulama başarılı olunca usta kendi en az 6 karakterli şifresini iki kez girerek oluşturur. Sonraki açılışlarda bağlantı kodu tekrar istenmez; yalnızca kendi şifresiyle giriş yapar.
7) Girişten sonra personel hesabı, yetkiler ve yalnızca kendisine atanmış servis/randevu kayıtları otomatik eşitlenir.
8) Ana tablet ana işletme verisini kendi odasında tutar. Her personel odasına yalnızca o ustanın kayıtları gönderilir; usta cihazından gelen değişiklikler ana sisteme geri alınır.
9) Ana tablet ve Usta APK açık ve internete bağlıyken yaklaşık 60 saniyede bir eşitleme yapar. Uygulama tamamen kapalıyken anlık eşitleme garanti edilmez.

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
- `device_limit_reached`: Oda başına en fazla 256 cihaz desteklenir. Eski kurulumlardan kalan cihaz kayıtları bu sınırı doldurabilir.
- `encrypted_payload_too_large_or_invalid`: Sıkıştırılmış/şifreli cihaz verisi 6 MiB sınırını aşıyor. Büyük gömülü görseller aktarım sınırını doldurabilir; önce gereksiz/çok büyük görsel eklerini azaltın ve uygulama içinden yedek alın.
- Bağlantı hatası: Sunucu URL'sinin `https://` ile başladığını ve Worker deploy işleminin tamamlandığını kontrol edin.

Bu TERMOVEX Worker daha önce kullanıcının Cloudflare hesabında yayınlanmıştır. Mevcut sürümde tekrar yayınlama yapılmaz; mevcut Worker adresi kullanılır.

1.4.95 USTA İLK KURULUM VE OTOMATİK PERSONEL EŞİTLEME
------------------------------------------------------
- Ana tablet ve Usta APK ayrı varyantlardır. Ana tablet paketi com.termovex.pro, Usta paketi com.termovex.pro.usta kimliğini kullanır.
- Yeni Usta APK ilk kurulumunda 0000 PIN'i veya ana tablet yönetici şifresini istemez. Önce kişisel TVXNET1 bağlantı kodu doğrulanır; sonra usta kendi şifresini oluşturur. Sonraki açılışlarda yalnızca bu kişisel şifre kullanılır.
- Ana tablet her personel odasını ayrı ayrı eşitler; Usta cihazı yalnızca kendi personel odasına bağlanır. Uygulama açık ve internet erişimi varken yaklaşık 60 saniyede bir çalışır.
- Uygulama yeniden ön plana geldiğinde ve internet bağlantısı geri geldiğinde de eşitleme tetiklenir.
- Uygulama tamamen kapalıyken veya Android tarafından durdurulmuşken anlık eşitleme garanti edilmez. Yeni kayıtların iki cihaza ulaşması için cihazlarda uygulama zaman zaman açılmalı ve internete bağlı olmalıdır.
- 1.4.93 sürümü WorkManager tabanlı kapalı uygulama arka plan eşitlemesi içermez.

YENİ PERSONEL İZOLASYONU VE KOD YENİLEME (1.4.95)
-------------------------------------------------
Bu sürümde senkronizasyon odaları `company` (ana işletme) veya `staff` (tek personel) kapsamıyla kilitlenir. Aynı oda daha sonra diğer kapsamla kullanılamaz. Eski sürümlerde oluşturulmuş ve kapsam bilgisi bulunmayan odalar, yanlışlıkla eski şirket verisini personele açmamak için `legacy_room_requires_new_pairing` yanıtıyla durdurulur.

Güncelleme sırası:
1) Temel 1.4.95 oda kapsamı koruması henüz yayınlanmadıysa bu klasördeki Worker kodunu bir kez yayınlayın: `npx wrangler@latest deploy`. Bu Usta ilk kurulum güncellemesi Worker kaynak kodunu değiştirmez; 1.4.95 Worker zaten yayındaysa tekrar deploy gerekmez.
2) Ana tablette yeni uygulamayı açın. Personel Yetki ve Bağlantı ekranından her personel için yeni kişisel bağlantı kodu oluşturun. Eski personel kodlarını tekrar kullanmayın.
3) Ana tabletin internet senkronizasyon panelinde “Ana cihaz kodunu değiştir” düğmesini kullanın. İki aşamalı onaydan sonra eski ana oda iptal edilir ve yeni ana cihaz kodu oluşturulur. Şirketin yerel kayıtları silinmez.
4) Ana tablet ve her Usta telefonunda yeni uygulama sürümünü kurun. Ana tablette internet senkronizasyonunu çalıştırın; Usta telefonunda ilk açılış ekranına ilgili personele ait yeni kişisel kodu girip doğrulayın, sonra kendi şifresini oluşturun.
5) Her Usta telefonu yalnızca kendisine ait `staff` odasını kullanmalıdır. Ana işletme kodunu hiçbir Usta telefonuna vermeyin.

Usta APK ilk kez 1.4.95 ile açıldığında önceki sürümden kalmış yerel şirket verisi önbelleği bir defaya mahsus temizlenir. Bu işlem yalnızca Usta APK'nın yerel web veritabanına uygulanır; ana tablet veritabanına dokunmaz. Eski personel odaları otomatik taşınmaz; her personel için yeni kodla eşleştirme gerekir.

Not: Worker oda kapsamını ve eski kod iptalini sunucu tarafında uygular; fakat sunucu AES-GCM ile şifrelenmiş veri içeriğini okuyamaz. Ana tabletin personel odasına gönderdiği içeriğin personel bazında daraltılması uygulama tarafındaki `tvxBuildStaffScopedData` işleviyle yapılır. Bu nedenle yeni sürümde yalnızca ana tablet üzerinden üretilmiş kişisel personel kodları kullanılmalıdır.


META / INSTAGRAM / FACEBOOK ENTEGRASYONU – ÖN HAZIRLIK 1.4.161
===============================================================
Bu sürümde Meta OAuth yönlendirme ve callback uçları, OAuth state doğrulaması, Meta bağlantı durumunu token göstermeden sunan uç ve webhook doğrulama ucu hazırlanmıştır. Meta geliştirici kaydı yapılmadığı için gerçek hesap bağlantısı henüz etkin değildir.

META APP KAYDI SONRASI YAPILACAKLAR
----------------------------------
1) Meta for Developers üzerinde Business türünde uygulama oluşturun ve App ID / App Secret değerlerini alın.
2) App Dashboard > Use cases / Products bölümünde Facebook Login for Business, Instagram API ve Webhooks özelliklerini etkinleştirin. Ürün isimleri panelde değişebilir.
3) OAuth Redirect URI olarak tam şu adresi ekleyin: https://termovex-sync.tolcaytetikel.workers.dev/meta/callback
4) Cloudflare Worker dizininde aşağıdaki komutları çalıştırın (değerleri kendi Meta uygulamanızdan girin):
   npx wrangler secret put META_APP_ID
   npx wrangler secret put META_APP_SECRET
   npx wrangler secret put META_WEBHOOK_VERIFY_TOKEN
   npx wrangler secret put META_TOKEN_ENCRYPTION_KEY
   (META_TOKEN_ENCRYPTION_KEY için 32 baytlık base64 anahtar üretin: openssl rand -base64 32)
5) `META_WEBHOOK_VERIFY_TOKEN` için uzun ve rastgele bir değer üretin; Meta Webhooks doğrulama ekranına da aynı değeri girin.
6) Worker kaynak kodunu ve yeni Durable Object migration'ını yayınlayın: npx wrangler@latest deploy
7) Termovex tablet uygulamasında Müşteri Kazanım Merkezi > Ayarlar alanına Worker adresini kaydedin. Ardından Instagram & Facebook sekmesinden Meta hesabını bağlayın.
8) Meta App Review ve Business Verification gerekebilecek izinler için gerekli ekran kayıtlarını, gizlilik politikası ve veri silme talimatı URL'lerini tamamlayın.

İSTENEN META İZİNLERİ
---------------------
pages_show_list, pages_read_engagement, pages_manage_metadata, instagram_basic, instagram_manage_insights, instagram_manage_comments, instagram_manage_messages, pages_messaging. Meta yalnızca uygulamanın kullanım amacı ve inceleme durumuna uygun izinleri verebilir. Mesaj izinleri ve webhook abonelikleri için ek şartlar olabilir.

GÜVENLİK VE SINIRLAR
-------------------
- App Secret ve erişim tokenları Android HTML/JavaScript içine konulmaz. Meta erişim bilgisi Durable Object içinde AES-256-GCM ile şifrelenerek saklanır; `META_TOKEN_ENCRYPTION_KEY` Cloudflare Secret olarak tutulmalıdır.
- OAuth state tek kullanımlıktır ve 10 dakika içinde kullanılmalıdır.
- Uygulama durumu endpoint'i token döndürmez.
- Webhook POST uç noktası X-Hub-Signature-256 imzasını doğrular; bu ilk hazırlık sürümünde olayları işleyip müşteri kaydına dönüştürmez. Olay kuyruğu/işleme ve mesaj ekranı sonraki entegrasyon adımıdır.
- Instagram profil ziyaretçilerinin kimlik listesi API ile alınamaz. İçerik erişimi, Insights, yorumlar, bahsetmeler ve izin verilen mesajlar desteklenebilir.
- Bu kaynak kodu Meta'ya kayıt yapılmış veya izinleri onaylanmış gibi göstermez. App Review / Advanced Access tamamlanmadan bazı veri alanları çalışmayabilir.

META RESMİ DOKÜMANTASYON
------------------------
Insights: https://developers.facebook.com/docs/insights/overview
Instagram Webhooks: https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/
Pages Webhooks: https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-pages

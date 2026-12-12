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
6) Mevcut yayın için adres https://termovex-sync.tolcaytetikel.workers.dev şeklindedir. Bu adresi ana tablet ve tüm personel telefonlarında TERMOVEX > Hızlı İşlemler > Personel Yetki ve Bağlantı > İnternet üzerinden telefon-tablet bağlantısı ekranındaki HTTPS sunucu adresine yazıp kaydedin.

UYGULAMA CİHAZLARINI EŞLEŞTİRME
-------------------------------
1) Ana tablette Personel Yetki ve Bağlantı > İnternet üzerinden telefon-tablet bağlantısı ekranını açın. “Ana cihaz kodunu göster / oluştur” düğmesine basın.
2) Oluşan `TVXNET1|...` kodunun tamamını Kopyala ile alın. Kod iki sırrı içerir: sunucuya erişim ve cihazda AES-GCM şifreleme. Kodu yalnızca yetki verdiğiniz personele güvenli yoldan gönderin.
3) Personel telefonunda aynı uygulama sürümünü açıp aynı sunucu adresini kaydedin. Ana cihazdan aldığınız kodu kutuya yapıştırıp “Bu cihaza kodu kaydet” düğmesine basın.
4) Her iki cihazda da “Şimdi internet üzerinden senkronize et” düğmesine basın. Aynı Wi-Fi gerekmez; mobil veri veya herhangi bir internet bağlantısı kullanılabilir.
5) Yeni kayıtlar değiştikçe senkronizasyonu tekrar başlatın. Bu sürüm manuel eşitlemedir; arka planda sürekli otomatik senkronizasyon veya anlık sohbet değildir.

VERİ AKIŞI VE GÜVENLİK
----------------------
- İstemci veriyi Android cihazın içinde GZIP ile sıkıştırıp AES-256-GCM ile şifreler. Sunucu sadece şifreli veri metnini ve bağlantıyı yetkilendiren erişim anahtarını alır; şifreleme anahtarı sunucuya gönderilmez.
- Aynı işletme bağlantı koduna sahip cihazlar aynı veri odasına katılır. Kodun tamamını kaybederseniz yeni cihazı bağlayamazsınız; kodu yönetici cihazda ve güvenli bir yerde saklayın.
- Personel telefonuna mevcut uygulama modeli gereği işletme verisinin eşitlenmiş kopyası gelir. Sayfa/işlem izinleri uygulama içinde uygulanır; bu, kayıt bazında veri gizliliği/izolasyonu değildir. Yalnızca güvendiğiniz personele tam bağlantı kodu verin.
- Düzenli olarak ana tablette Ayarlar > Veri yedeği bölümünden ayrıca JSON yedeği oluşturun. Bulut eşitleme, bağımsız yedeğin yerine geçmez.
- Cloudflare hesabı ve Worker URL'si işletme sahibinin kontrolünde olmalıdır. Worker kodunu üçüncü kişilerle paylaşmadan önce inceleyin.

SORUN GİDERME
-------------
- `connection_code_invalid`: Cihazlardaki bağlantı kodu aynı değil; ana cihazdaki tam kodu yeniden içe aktarın.
- `device_limit_reached`: Oda başına en fazla 8 cihaz desteklenir.
- `encrypted_payload_too_large_or_invalid`: Sıkıştırılmış/şifreli cihaz verisi 6 MiB sınırını aşıyor. Büyük gömülü görseller aktarım sınırını doldurabilir; önce gereksiz/çok büyük görsel eklerini azaltın ve uygulama içinden yedek alın.
- Bağlantı hatası: Sunucu URL'sinin `https://` ile başladığını ve Worker deploy işleminin tamamlandığını kontrol edin.

Bu TERMOVEX Worker daha önce kullanıcının Cloudflare hesabında yayınlanmıştır. Mevcut sürümde tekrar yayınlama yapılmaz; mevcut Worker adresi kullanılır.

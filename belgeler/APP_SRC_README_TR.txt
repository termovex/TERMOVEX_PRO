TERMOVEX PRO 1.4.21

Bu kaynak pakette: İşletme özeti/Hızlı İşlemler ana sayfa sıralaması, muhasebe alacak bloklarının tam genişlikte dikey yerleşimi, Kombi ve Klima sık gelen şikâyet listeleri ve arıza kataloğu için Excel içe aktarma desteği bulunur.

Sık gelen şikâyetler Ayarlar ve Yedekleme > Sık Gelen Şikâyet Listeleri bölümünden düzenlenir. Her satır bir şikâyet olarak kaydedilir.

Arıza kodları içe aktarımı Kombi veya Klima arıza sayfasındaki “Excel'den arıza kodu ekle” panelindedir. .xlsx ve .csv desteklenir. Başlıklarda Marka, Model ve Arıza Kodu zorunludur. İsteğe bağlı Cihaz Türü sütunu tek Excel dosyasından hem Kombi hem Klima kayıtlarını ayırabilir. .xls dosyalarını önce .xlsx olarak kaydedin.

Uygulama adı TERMOVEX. Sürüm: 1.4.21 (versionCode 161).

GitHub deposunun kökünde tvx117 klasörünün içeriği bulunmalıdır. .github klasörünü atlamayın. GitHub Actions > TERMOVEX APK Build > Run workflow ile termovex.apk üretin.

Mevcut uygulamayı kaldırmadan üzerine güncelleyin. Güncellemeden önce uygulama içinden yedek alın. Cloudflare sunucusu değişmedi; yeniden deploy gerekmez.


USTA İLK KURULUM GÜNCELLEMESİ (1.4.95 temel proje)
- Ana tablet `assets/index.html` dosyasını kullanır. Usta flavor'ı `assets/index_usta.html` dosyasını yükler; böylece ana tablet giriş arayüzü ve akışı ayrı bırakılır.
- İlk açılışta Usta doğrudan en az 6 karakterli kişisel şifresini iki kez girerek oluşturur. Ana tabletin yönetici PIN’i/şifresi istenmez.
- Şifre kaydedildikten sonra ikinci ekranda kendisine gönderilen kişisel TVXNET1 bağlantı kodunu girer. Kod Cloudflare personel odasında doğrulanır; aynı personele ait şifreli yetki/veri kaydı alınmadan program açılmaz.
- Sonraki açılışlarda yalnızca ustanın kendi oluşturduğu şifre istenir. Şifre Android uygulamasının özel SharedPreferences alanında PBKDF2 hash olarak saklanır.
- Bağlantı doğrulandıktan sonraki açılışlarda yalnızca kişisel şifre istenir. Giriş sonrası kişiye özel servis/randevu ve yetki verisi otomatik eşitlenir.
- Cloudflare Worker değişmedi; bu paket için Worker deploy gerekmez.

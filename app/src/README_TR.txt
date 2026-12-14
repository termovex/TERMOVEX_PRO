TERMOVEX PRO 1.4.21

Bu kaynak pakette: İşletme özeti/Hızlı İşlemler ana sayfa sıralaması, muhasebe alacak bloklarının tam genişlikte dikey yerleşimi, Kombi ve Klima sık gelen şikâyet listeleri ve arıza kataloğu için Excel içe aktarma desteği bulunur.

Sık gelen şikâyetler Ayarlar ve Yedekleme > Sık Gelen Şikâyet Listeleri bölümünden düzenlenir. Her satır bir şikâyet olarak kaydedilir.

Arıza kodları içe aktarımı Kombi veya Klima arıza sayfasındaki “Excel'den arıza kodu ekle” panelindedir. .xlsx ve .csv desteklenir. Başlıklarda Marka, Model ve Arıza Kodu zorunludur. İsteğe bağlı Cihaz Türü sütunu tek Excel dosyasından hem Kombi hem Klima kayıtlarını ayırabilir. .xls dosyalarını önce .xlsx olarak kaydedin.

Uygulama adı TERMOVEX. Sürüm: 1.4.21 (versionCode 161).

GitHub deposunun kökünde tvx117 klasörünün içeriği bulunmalıdır. .github klasörünü atlamayın. GitHub Actions > TERMOVEX APK Build > Run workflow ile termovex.apk üretin.

Mevcut uygulamayı kaldırmadan üzerine güncelleyin. Güncellemeden önce uygulama içinden yedek alın. Cloudflare sunucusu değişmedi; yeniden deploy gerekmez.


TERMOVEX 1.4.98 – PERSONEL HESAP AKTİF/PASİF
- Personel Yetki ve Bağlantı kartına Hesap aktif anahtarı eklendi.
- Pasif hesapların sunucu üzerinden personel girişi reddedilir; yeniden aktif edilince giriş izni açılır.
- Worker kayıt işlemi aktif durumunu saklar. Cloudflare Worker yeniden deploy edilmelidir.
- APK sürümü 1.4.98 / versionCode 237.

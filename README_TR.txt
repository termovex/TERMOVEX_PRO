TERMOVEX.PRO Android projesi

GitHub'a ZIP içindeki dosyaları klasör yapısını koruyarak yükleyin.
APK oluşturmak için GitHub > Actions > TERMOVEX.PRO APK Build > Run workflow.
Başarılı çalışınca TERMOVEX-PRO-APK adlı artifact içinden app-debug.apk dosyasını indirin.

Paket kimliği: com.termovex.pro
Bu proje eski TERMOVEX uygulamasından ayrı kurulur.
Uygulama verileri cihazdaki WebView yerel depolamasında tutulur; düzenli JSON yedeği alın.


Sürüm 1.0.3: Teknik servis PDF paylaşımında Android PrintDocumentAdapter callback kurucu erişim hatası giderildi. PDF, Android PdfDocument ile sayfalı olarak oluşturulup paylaşım ekranına aktarılır.


Sürüm 1.0.9 değişiklikleri:
- Yedekler Android 10 ve üzeri cihazlarda ortak depolamadaki Belgeler/TERMOVEX klasörüne tarih-saat içeren ayrı JSON dosyaları olarak kaydedilir. Önceki yedeklerin üzerine yazılmaz.
- Android 8/9 cihazlarda uygulamanın Belgeler/TERMOVEX klasörü kullanılır.
- Uygulama başlatıcı ikonu TERMOVEX logosuyla güncellendi.


Sürüm 1.1.5: Müşteri kartı açılışında otomatik kaydırma ve taşeron/personel ayrımı. Taşeron işlerinde iş tutarının %50'si TERMOVEX gelir payı, %50'si taşeron usta hakedişi olarak işlenir.


Sürüm 1.1.8: Tablet/telefon başlatıcı simgesi ve Android açılış logosu TERMOVEX markasıyla yenilendi. Uygulama ilk açıldığında en az 6 karakterli kişisel şifre oluşturulur; sonraki açılışlarda şifre sorulur. Şifre Android uygulamasının özel alanında rastgele salt ve PBKDF2-HMAC-SHA256 özetiyle saklanır. Mevcut TERMOVEX.PRO kayıtlarına dokunulmaz.

Önemli: Uygulama güncellenirken mevcut uygulamanın üzerine kurun; uygulamayı kaldırmayın ve uygulama verilerini temizlemeyin. Şifrenizi unutmayın; şifreyi sıfırlamak uygulama içindeki kayıtları silmeden yapılacak ayrı bir yönetim adımı gerektirir.

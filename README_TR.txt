TERMOVEX 1.4.68 GÜNCELLEMESİ
- Tedarikçi Fiyatları başlığı Parça Fiyatları başlığıyla aynı puntoya getirildi.
- Model / Malzeme türü hücresindeki yeşil alt açıklamalar kaldırıldı.
- Yalnızca Geliş Fiyatı altında kırmızı KDV DAHİL etiketi bırakıldı.
- Geliş fiyatını güncelle düğmesi küçültülerek Tedarikçi Fiyatları başlığının sağına alındı; birden fazla fiyat varsa güncellenecek kayıt seçtiriliyor.
- Servis fiyatı gir düğmesi Servis Fiyatı tutarının altına taşındı.
- Teknik Servis Formu Listeleri bölümündeki işlem düğmesi “Tamamlandı” olarak adlandırıldı; tıklandığında kayıt aktif listeden çıkarılıp doğrudan Arşiv’e taşınır.
- Otomatik ve manuel normal yedeklerde tarihli dosya adı kullanılır; en yeni 3 normal yedek korunur, daha eskileri temizlenir. Güncelleme yedekleri ayrı adlandırıldığında temizleme dışında tutulur.

TERMOVEX 1.4.67 - Parça fiyatı ekranında Parça Fiyatları/Tedarikçi Fiyatları bölümü Fiyat Kataloğu alanının üstüne alındı. Geliş fiyatının altında kırmızı KDV DAHİL etiketi gösterilir; servis fiyatı aynı punto ve kalınlıktadır. Servis fiyatı düzenleme işlemi İşlem sütununa taşındı.

TERMOVEX 1.4.66 güncellemesi:
- Hizmet Tamamlandı işlemi servis kaydını aynı işlemde aktif listeden kaldırıp doğrudan Hizmeti Tamamlananlar Arşivi'ne taşır.
- Ana sayfa Hızlı İşlemler kısayolu tam adıyla Teknik Servis Formu olarak gösterilir.
- Vaillant ecoTEC pure VMW 236/7-2 ve VMW 286/7-2 için üretici montaj/bakım kılavuzundan 32 model-özel arıza kodu eklenir.

TERMOVEX 1.4.65 - Arayüz ve servis arşivi güncellemesi
- İkinci el cihaz ekleme ve cihaz listeleri başlıkları renkli/büyük hale getirildi.
- Müşteriler listesi profesyonel açılır-kapanır bölüme taşındı.
- Hızlı işlemlerde Teknik Servis kısayolu TSF olarak adlandırıldı.
- Teknik Servis Formu listeleri açılır-kapanır; tamamlanan hizmetler arşivlenir ve arşivden geri alınabilir.
- Hesap makinesi ekranına yumuşak renkli tasarım eklendi.
- Hizmet dağılımı pasta grafiği için kategori eşleştirme yedeği eklendi.
- Personel bölümündeki Usta / Teknisyen Ata başlığı büyütüldü ve renklendirildi.

TERMOVEX 1.4.62 – TAM KAYNAK PROJE

1.4.62 YAKLAŞAN ÖDEMELER LİSTE DÜZENLEMESİ
- Süresiz Ödemeler listesi, Sosyal Medya Ödemeleri listesiyle yan yana yerleştirildi.
- Ödenecekler, Ofis Ödemeleri, Sosyal Medya Ödemeleri ve Süresiz Ödemeler başlıkları aynı yazı boyutunda düzenlendi.
- Üstteki listeler ile alttaki listeler arasına 2 cm boşluk eklendi.
- Her ödeme listesi başlığına farklı renk verildi.

TERMOVEX 1.4.50 – TAM KAYNAK PROJE

1.4.50 RANDEVU EKRANI DÜZENLEMESİ
- Ana sayfadaki Randevu Listesi bölümünde yalnızca Bugün ve Yarın filtreleri bulunur; Tümü ve Tarih Aralığı kaldırılmıştır.
- Randevular sekmesinde Tarih Aralığı ve Tümü düğmeleri Kaydedilen Randevular başlığının yanına taşınmıştır.
- Tarih Aralığı düğmesi başlangıç/bitiş tarih alanlarını açar; Tarih Aralığını Uygula seçilen aralığı uygular.
- Randevu kayıtlarının saklanma ve yedekleme yapısı değiştirilmemiştir.


Bu paket Android uygulamasının tam kaynak kodunu ve mevcut Cloudflare senkronizasyon Worker kaynaklarını içerir.

1) GÜNCELLEME İÇERİĞİ
- Ana sayfada İşletme Özeti, Hızlı İşlemler'in üstünde gösterilir.
- Muhasebe ekranında Beklenen Tahsilat'ın altında Ustadan Alacaklar ve Diğer Alacaklar tam genişlikte, açılır-kapanır bloklar halinde yer alır.
- Arıza Kodları ana sayfasında Kombi ve Klima için ayrı Sık Gelen Şikâyetler blokları bulunur.
- Ayarlar ve Yedekleme > Sık Gelen Şikâyet Listeleri alanından Kombi ve Klima listeleri düzenlenebilir.
- Kombi ve Klima arıza kataloğuna .xlsx veya .csv dosyasından toplu kayıt aktarılabilir.
- Excel/CSV başlıklarında Marka, Model ve Arıza Kodu zorunludur. Açıklama, Muhtemel Neden, Kontrol ve Çözüm, Kaynak URL, Kaynak Adı ve Model Notu isteğe bağlıdır.
- İsteğe bağlı Cihaz Türü sütunu aynı dosyada Kombi ve Klima kayıtlarının ayrıştırılmasını sağlar.
- Eski .xls dosyalarını önce .xlsx biçimine dönüştürün.
- Aynı marka/model/kod eşleşmesi mevcutsa kayıt güncellenir; yinelenen satırlar tekilleştirilir.
- Excel şablonu arıza kataloğu içe aktarma alanından indirilebilir.
- İlk kurulum için 171 başlangıç arıza kaydı (88 Kombi, 83 Klima) bulunur. Seed işlemi mevcut aynı marka/model/kod kayıtlarını tekrar eklemez ve kullanıcının özel kayıtlarını silmez.

2) GITHUB ÜZERİNDEN APK OLUŞTURMA
- Bu paketteki tvx117 klasörünün İÇERİĞİNİ GitHub deposunun ana dizinine yükleyin. tvx117 klasörünü iç içe koymayın.
- .github klasörünü ve içindeki workflows/build-apk.yml dosyasını mutlaka koruyun.
- GitHub > Actions > TERMOVEX APK Build > Run workflow adımlarını çalıştırın.
- Oluşan termovex-apk artifact paketinden termovex.apk dosyasını indirin.
- Mevcut uygulamayı kaldırmadan üzerine güncelleyin. Önce uygulama içinden veri yedeği alın.

3) CLOUDFLARE
- cloudflare-sync klasörü mevcut Worker kaynak kodudur.
- Bu sürümde Worker kodu değişmedi; sadece Android uygulamasını güncelliyorsanız Cloudflare'a yeniden deploy yapmanız gerekmez.
- Worker'da ileride değişiklik yapılırsa cloudflare-sync klasöründe wrangler deploy komutu çalıştırılır.

3) 1.4.23 GÖRSEL VE HIZLI MENÜ DÜZENLEMELERİ
- Kombi ve Klima arıza kodu ekranları daha profesyonel kart, başlık, arama, marka/model/kod hiyerarşisi ve çözüm alanlarıyla yenilendi.
- Üst çubuktaki Ayarlar butonu belirginleştirildi; ana Hızlı İşlemler menüsüne ayrıca Ayarlar kısayolu eklendi.
- Personel Yetki ve Bağlantı kısayolu ana menüden kaldırıldı; Ayarlar ekranına taşındı.
- Hızlı İşlemler'e Outlook kısayolu eklendi. İlk kullanımda Microsoft hesabıyla Outlook oturumu açılır. Ayarlar ekranından Outlook e-posta adresi de kaydedilebilir.
- Outlook kısayolu Outlook web girişini açar; Microsoft Graph/OAuth posta senkronizasyonu veya uygulama içinden e-posta gönderimi bu sürümde etkin değildir.

SÜRÜM: Android versionName 1.4.23 / versionCode 163.

4) EXCEL ŞABLONU İNDİRME DÜZELTMESİ
- Arıza Kodları > Excel'den arıza kodu ekle alanındaki “Excel şablonunu indir” düğmesi Android WebView'de artık Blob URL indirmesi kullanmaz.
- Android dosya kaydetme penceresi (Storage Access Framework) açılır. Kullanıcı Downloads/İndirilenler veya Belgeler konumunu seçerek gerçek .xlsx dosyasını kaydedebilir.
- Şablonun ilk sayfası içe aktarıcıyla uyumlu sütun başlıklarını içerir: Cihaz Türü, Marka, Model, Arıza Kodu, Arıza Açıklaması, Muhtemel Neden, Kontrol ve Çözüm, Kaynak URL, Kaynak Adı, Model Notu.
- Tarayıcı ortamında Android yerel köprüsü yoksa Excel ile açılabilen UTF-8 CSV yedek indirmesi sunulur.
- Excel şablonu app/src/main/assets/TERMOVEX_Ariza_Kodu_Sablonu.xlsx dosyasından kaydedilir.


4) EXCEL ŞABLONU İNDİRME DÜZELTMESİ
- Arıza Kodları > Excel'den arıza kodu ekle alanındaki şablon düğmesi Android WebView'de artık Blob URL indirmesi kullanmaz.
- Android'in Dosya Kaydet penceresi açılır. Kullanıcı Downloads/İndirilenler veya Belgeler gibi bir konum seçerek gerçek .xlsx dosyasını kaydedebilir.
- XLSX dosyası app/src/main/assets/TERMOVEX_Ariza_Kodu_Sablonu.xlsx içinden kopyalanır; ek depolama izni gerektirmez.
- Şablonun ilk sayfası içe aktarma işleviyle uyumlu sütun başlıklarını içerir: Cihaz Türü, Marka, Model, Arıza Kodu, Arıza Açıklaması, Muhtemel Neden, Kontrol ve Çözüm, Kaynak URL, Kaynak Adı, Model Notu.
- Masaüstü/tarayıcı kullanımında Android köprüsü bulunmazsa Excel uyumlu UTF-8 CSV yedeği indirilir.
- Kullanıcı dosya seçiciyi iptal ederse uygulama bunu hata olarak değil, iptal olarak bildirir.


1.4.24 YEDEKLEME VE PDF KLASÖRÜ
- Uygulama arka plana alındığında WebView içindeki TERMOVEX verisi otomatik JSON yedeğine alınır.
- Yedekler Belgeler/TERMOVEX/Yedek klasörüne yazılır; yeni yedek başarıyla kaydedildikten sonra tarih sırasına göre yalnızca en yeni iki yedek korunur.
- Manuel yedekleme de aynı Yedek klasörünü kullanır.
- Oluşturulan servis ve personel PDF dosyaları Belgeler/TERMOVEX/PDF klasörüne kaydedilir.
- Android 10 ve üzeri cihazlarda MediaStore ile ortak Belgeler klasörü kullanılır. Android 9 ve altı sürümlerde mevcut uygulama depolama kısıtları nedeniyle uygulamaya ait Documents alanı kullanılır.


TERMOVEX 1.4.25 değişiklikleri: Son üç otomatik/manüel yedek korunur; daha eski yedekler temizlenir. Hızlı İşlemler menüsünden Ayarlar kartı kaldırıldı (üst başlıktaki Ayarlar butonu korunur). Outlook kısayolu Android cihazda yüklü Microsoft Outlook uygulamasını açar; yüklü değilse Play Store sayfasına yönlendirir.


TERMOVEX 1.4.26 - GENLEŞME TANKI FİYAT KATALOĞU
- Yedek Parça ve Stok ekranına ayrı bir Genleşme Tankı Fiyat Kataloğu eklendi.
- İlk iki ürün liste sayfasında görünen 40 ürün; marka, model ve KDV dahil fiyatıyla tedarikçi fiyat referansı olarak gösterilir.
- Bu fiyat referansları gerçek stok miktarı oluşturmaz ve mevcut stok kayıtlarını değiştirmez.
- Her kartta kaynak site bağlantısı bulunur. Fiyatlar kaynak sitenin değişebilen liste fiyatlarıdır; satın alma öncesinde kaynak sayfadan doğrulanmalıdır.


TERMOVEX 1.4.27 – STOK EKRANI VE TEDARİKÇİ FİYAT TAKİBİ
-------------------------------------------------------
- Stok giriş formu tek bir “Yeni Stok Girişi” açılır alanına taşındı; ilk açılışta kapalıdır.
- İşletmenin gerçek stok miktarları tedarikçi fiyat kataloğundan ayrı tutulur.
- Genleşme tankı tedarikçi kataloğu marka/model ve KDV dahil fiyatla listelenir.
- Fiyat Güncelleme alanı eklendi. Kaynak siteyi açıp kontrol ettikten sonra ürün satırından yeni fiyat girilebilir.
- Eski/yeni fiyat ve tarih supplierPriceHistory listesinde saklanır.
- Tedarikçi fiyatları otomatik olarak web sitesinden çekilmez; kullanıcı kontrolü ve onayıyla güncellenir.
- Mevcut müşteri, servis, stok ve diğer işletme kayıtları korunur.


TERMOVEX 1.4.28 – OTOMATİK YEDEK GÜVENİLİRLİĞİ
- Her veri kaydından sonra son doğrulanmış veritabanı anında Android tarafındaki yedek önbelleğine aktarılır.
- Uygulama arka plana geçerken önbellekteki dolu veri kullanılarak yedek alınır; kapanışta WebView JavaScript callback süresi beklenmez.
- Boş veya geçersiz yedekler kaydedilmez ve eski yedekler silinmez.
- Son üç geçerli yedek korunur.

TERMOVEX 1.4.58 (versionCode 198)
- Ayarlar içindeki Personel Yetki ve Ata alanı açılır/kapanır hale getirildi; açık/kapalı tercihi cihazda korunur.
- 2026-12-12 tarihli kullanıcı JSON fiyat kataloğu (322 kayıt, 28 marka, 19 kategori) uygulama varlıklarına eklendi.
- Stok Yönetimi parça aramasında seçim sırası cihaz türü > marka > model > ürün adı olarak düzenlendi; tedarikçi fiyatları seçilen ürünün tam adı ve modeliyle eşleştirilir.
- İnternet senkronizasyonunda supplierPriceCatalog kayıtları sourceKey üzerinden tekilleştirilir; elle güncellenen fiyat ve satış fiyatı alanları korunur.
- Paket kimliği com.termovex.pro korunmuştur.


TERMOVEX 1.4.94 – PERSONEL BAZLI AYRI SENKRONİZASYON
- Her personel için ayrı Cloudflare Durable Object odası, erişim anahtarı ve AES-GCM şifreleme anahtarı oluşturulur.
- Ana tablet, her personelin kendi odasına yalnızca adına atanmış servis ve randevu kayıtlarını gönderir.
- Usta APK ilk açılışında eski ortak işletme bağlantı profilini ve eski yerel veri kopyasını temizler; kişisel davet kodu ile yeniden eşleşir.
- Usta cihazı finans, banka, stok, diğer personel ve şirket genel ayar kayıtlarını yerel veritabanında tutmaz.
- Ana tablet personel odalarındaki usta kayıtlarını tekrar alır ve ana veritabanıyla birleştirir.
- Her personele özel bağlantı kodu Personel Yetki ve Ata kartından oluşturulabilir ve WhatsApp ile gönderilebilir.
- Worker aynı /sync/{roomId} uç noktasını kullanır; her personel için ayrı roomId üretildiğinden Worker kaynak kodu değişikliği gerekmez.

TERMOVEX 1.4.97 – MERKEZİ PERSONEL GİRİŞİ
-----------------------------------------
Bu sürüm ana tablet ile Usta uygulamasının giriş akışını kullanıcı adı/şifre merkezli hale getirmek için geliştirilmiştir.

GÜNCELLEME SIRASI
1. Önce cloudflare-sync klasöründeki Worker kodunu yayınlayın: npx wrangler@latest deploy
2. GitHub Actions ile hem tablet hem Usta APK varyantlarını derleyin.
3. Ana tablette Ayarlar > Personel Yetki ve Ata bölümüne girin. Personel için kullanıcı adı, şifre ve bölüm/işlem yetkilerini belirleyip Yetkileri Kaydet düğmesine basın. İlk kayıtta ayrı bağlant profili otomatik oluşturulur ve Cloudflare personel dizinine kaydedilir.
4. Usta telefonuna yeni Usta APK'yı yükleyin. Açılış ekranında yalnızca personel kullanıcı adı ve şifresi görünmelidir. Ana tablet PIN'i veya TVXNET bağlantı kodu istenmemelidir.
5. Giriş başarılı olunca kişisel bağlant profili otomatik kaydedilir ve personel odası senkronizasyonu başlar.

ÖNEMLİ
- Eski Usta APK ile yeni merkezi giriş akışını test etmeyin.
- İlk geçişte Usta cihazındaki eski yerel veritabanı önbelleği temizlenir. Ana tabletin yerel verileri değiştirilmez.
- Ana cihaz kodunu personele vermeyin. Personel bağlant profili kullanıcı adı/şifre doğrulamasından sonra sunucudan telefona teslim edilir.
- Sunucu veriyi çözemez; içerik cihazlar arasında AES-GCM şifreli aktarılır. Personel verisinin kapsamı ana tablet uygulamasında atanmış teknisyen adına göre filtrelenir ve her personel ayrı şifreli odaya yazılır. Worker kimliği doğrular ve ayrı oda/anahtar verir; şifreli kayıtların içeriğini açıp satır bazında incelemez.
- Bu kaynak paketi Android APK derlemesi ve iki gerçek cihaz testi yapılmadan canlı kullanım için doğrulanmış sayılmaz.


TERMOVEX 1.4.98 – PERSONEL HESAP AKTİF/PASİF
- Personel Yetki ve Bağlantı kartına Hesap aktif anahtarı eklendi.
- Pasif hesapların sunucu üzerinden personel girişi reddedilir; yeniden aktif edilince giriş izni açılır.
- Worker kayıt işlemi aktif durumunu saklar. Cloudflare Worker yeniden deploy edilmelidir.
- APK sürümü 1.4.98 / versionCode 237.


TERMOVEX 1.4.100 – PERSONEL HESABI DÜZENLEME
- Personel Yetki ekranına açılır Hesabı Düzenle alanı eklendi.
- Kayıtlı personelin kullanıcı adı düzenlenebilir; yeni şifre alanı boş bırakılırsa mevcut şifre korunur.
- Personel adı, telefonu, uzmanlığı ve çalışma şekli için Personel bilgilerini düzenle düğmesi eklendi.
- Hesap/izin kaydetme düğmesi belirginleştirildi.
- versionCode 238.

TERMOVEX 1.4.103 - PERSONEL BULUT OTURUMU VE SIFRE YONETIMI
- Usta girisinde Cloudflare hesap dogrulamasi tamamlandiktan sonra ilk personel senkronizasyonu otomatik baslatilir; baslangic senkronizasyonu basarisizsa uygulama veri ekranina gecmez.
- Uygulama acikken otomatik senkronizasyon yaklasik 60 saniyede bir ve internet geri geldiginde calisir. Uygulama tamamen kapaliyken anlik senkronizasyon garanti edilmez.
- Usta uygulamasinda eski yerel personel-PIN giris akisi devre disi birakilmistir; giris Cloudflare personel hesabi uzerinden yapilir.
- Usta kendi sifresini Personel Yetki ve Baglanti ekranindan degistirebilir. Yeni sifre en az 8 karakterdir; eski sifre sunucuda geri okunabilir olarak saklanmaz.
- Ana tabletin belirledigi bolum ve islem izinleri giris yanitindan alinir. Usta kendi izinlerini degistiremez.
- Bu surumde Cloudflare Worker da guncellenmelidir: cloudflare-sync klasorunde `npx wrangler@latest deploy` komutunu calistirin.
- Personel yetkileri uygulama arayuzunde uygulanir; sifreli veri tasima mimarisi nedeniyle tum islem izinlerinin Worker tarafinda tek tek dogrulanmasi bu surumde tamamlanmis sayilmaz. Kritik finansal islemlerde yalnizca uygulama ici gizlemeye guvenmeyin.


1.4.104: Usta giriş ekranına Cloudflare üzerinden kişisel internet bağlantı koduyla eşleştirme eklendi. Kod ana tabletin Personel Yetki ve Bağlantı bölümünden oluşturulur ve yalnızca ilgili ustayla paylaşılır.


TERMOVEX 1.4.106 - USTA GİRİŞ EKRANI
- Usta sürümünde açılış ekranında yalnızca turuncu USTA GİRİŞİ butonu gösterilir.
- Butona dokununca personel kullanıcı adı ve şifre alanları açılır.
- Uygulama gömülü Cloudflare Worker adresine otomatik bağlanır; ayrıca ana tablet bağlantı kodu girilmez.
- Ana tablette kaydedilen personel hesabı, aktiflik durumu ve bölüm/işlem izinleri giriş yanıtından alınır.
- Usta hesabı yalnızca yönetici tarafından kaydedilmiş yetkileri kullanır.

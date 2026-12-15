TERMOVEX 1.4.103 – Tedarikçi Parça Kataloğu Güncelleme Paketi

İÇERİK
- ana-tablet/assets/: Ana tablet uygulamasına ait güncellenmiş web varlıkları.
- usta/assets/: Usta uygulamasına ait güncellenmiş web varlıkları.
- TERMOVEX_Tedarikci_Parca_Katalogu_Sablonu.xlsx: Excel düzenleme/ekleme şablonu.

YAPILAN KOD DÜZENLEMELERİ
1. Ayarlar sayfasına Tedarikçi Parça Kataloğu bölümü eklendi.
2. Manuel tedarikçi ürünü ekleme formu eklendi.
3. Katalog dışa aktarma (Excel'in açabildiği UTF-8 CSV) ve .xlsx/.csv içe aktarma eklendi.
4. İçe aktarma sadece ekleme/güncelleme yapar; Excel'de olmayan eski kayıtları silmez.
5. Tedarikçi kataloğu db.supplierPriceCatalog alanında kalır; işletmenin db.stock stok adetlerini değiştirmez.
6. Excel kaynak listesindeki Model sütunu gerçek model adı olarak düzeltildi (ör. Airfel / Digifel). Parça adı ayrı alanda tutuldu. Bu, Parça Bul ekranındaki model eşleşmesini düzeltir.

ÖNEMLİ SINIRLAMA
Bu ZIP, APK'lardan çıkarılmış ve güncellenmiş Android WebView assets dosyalarını içerir. Android Studio/Gradle kaynak projesi değildir ve tek başına kurulabilir APK değildir. Güncellenmiş dosyalar Android projesindeki app/src/main/assets/ klasörüne uygulanıp proje üzerinden yeniden derlenmelidir. Orijinal APK'lar yeniden imzalanmadan doğrudan düzenlenemez.

ÖNCE YEDEK
Uygulamayı güncellemeden önce ana tablette Ayarlar > Veri yedeği > Yedek oluştur işlemini yapın.

# ImageKit kabul testi

Yerel kapsam, aynı kaynak, role ve taslağa erişim, galeri doluluk ve sıralama, dosya boyutu/tür/piksel doğrulaması, JPEG/WebP yeniden kodlama ve sunucu imzası. Yükleme göstergesi tarayıcıdan uygulamaya aktarımı ölçer. Sonrasında sunucunun doğrulama durumu ayrı gösterilir. İlk kayıt özel staging yoludur.

Yetkili test hesabında iki kullanıcı ile sırasıyla geçerli JPEG, yanlış bildirilen MIME, boş veya 4 MB üstü dosya, dolu galeri, sıralama ve ağ kesintisi denenir. Nesne UUID dosya adı ve alt metin doğrulanır. Yayımdan önce anonsuz staging URL’sinin erişim vermediğini kontrol edin. Hak onayından sonra onaylı kopya yolunu ve veritabanı kaydını karşılaştırın. Kaldırmada önce genel yolu kaldırın, sağlayıcı kopyasını yetkili işlemle temizleyip CDN purge yapın ve eski URL’yi yeniden doğrulayın. Üretim yayın anahtarları ve özel belge kovaları ayrı tutulur.

Belirsiz sağlayıcı sonucunda, özel klasör envanteri ile `media` kayıtlarını UUID üzerinden karşılaştırın. Yetkili testte örneği raporlayıp saklama süresi ve referans kontrolü sonrası manuel temizleyin. Otomatik orphan tarayıcı, taşıma/silme ve purge otomasyonu bu fazda devreye alınmadı. Gerçek yükleme, silme veya purge yapılmadı.

Yerel salt okunur karşılaştırma için `node scripts/reconcile-imagekit.mts provider.json media.json`. İlk dosyada `fileId/filePath`, ikincide `provider_id/storage_path` dizileri gerekir. Çıktı özel staging dosyalarına ait aday farklardır. İşlemde olan yüklemeleri ayırmak için yaş, kayıt tekrarı, sağlayıcı ve yasal saklama doğrulaması yapılır. Araç ağ isteği, yükleme veya silme yapmaz. Listeleri ve çıktıyı genel dosya alanlarında saklamayın.

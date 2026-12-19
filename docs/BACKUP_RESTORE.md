# Yedekleme ve geri yükleme

`npm run test:db -- --restore` temiz yerel PostgreSQL kümesine migrate eder, dump çıktısını aynı geçici kümedeki ayrı recovery veritabanına aktarır ve şirket yayını/CRM testlerini geri yüklenen kopyada çalıştırır. Hiçbir uzak adres parametresi kabul edilmez.

Üretimde plan ve DB bölgesini teyit edin. RPO/RTO ve yedek saklama süresini belgeleyin. PostgreSQL, Auth erişimi, Storage nesneleri ve ImageKit referanslarının yedek kapsamını ayrı teyit edin. İzole projede snapshot/PITR geri yüklemesi, şema sayımları, RLS, okuma/yazma, yayın kilidi ve imha istekleri test edilir. Sağlayıcı fiziksel yedeğini yerel SQL dump ile eşdeğer saymayın. Sürüm değişikliklerini önce eklemeli migration, gerekiyorsa önceki uyumlu uygulama sürümü veya ileri düzeltmeyle yönetin. Üretimde geri yükleme ve silme açık karar ister. [Geri dönüş planı](ROLLBACK_PLAN.md)

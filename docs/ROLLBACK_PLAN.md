# Geri dönüş planı

Yayın öncesi önceki Vercel deployment kimliği, Git tag, uyumlu şema ve test edilmiş yedek/PITR noktasını kaydedin.

1. Veri veya yetki sorunu varsa etkilenen yazmayı ve erişimi sınırlandırın. Olay kaydını koruyun, sorumluları bilgilendirin.
2. Uygulama hatasında son doğrulanmış deployment’ı yeniden yönetin ve Git düzeltmesini korumalı dalda yapın. Olağan uygulama geri dönüşünde DNS korunur.
3. Şema/veri sorunu varsa önce izole kopyaya dönün. Satırlar, RLS, Auth, ImageKit ve CRM ilişkileri doğrulansın. Son yazmaları ve silme taleplerini hesaplamadan üretimi değiştirmeyin.
4. Anonim ve yetkili smoke testleri, robots ve no-store kontrolünü tekrar çalıştırın. RPO/RTO sapmasını kayda geçirin.

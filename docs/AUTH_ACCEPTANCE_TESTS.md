# Authentication ve rol kabulü

Yerel PostgreSQL rol testleri admin, super_admin, iki danışman, içerik editörü ve anonim örnekleri kapsar. Anonim şirket taslağı okuması ve CRUD, danışmanlar arasında müşteri mutasyonu, yönetici dışı ayar değişikliği ve yayında görev ayrımı kontrol edilir. Yerel roller gerçek Supabase Auth oturumu değildir.

Korumalı ortam için ayrı Supabase projesi ve onaylı callback adresi gerekir. Davetli yönetici ve danışmanla giriş yapın. Yetkisiz ve erişimi kaldırılmış üçüncü hesapla panel/özel belge/müşteri isteklerinin durumunu sınayın. Token süresi ve yenileme, çıkış sonrası geri tuşu/cache, MFA kaydı/kurtarma ve yetkisiz değişikliği iki bağımsız tarayıcı profiliyle doğrulayın. İlk yöneticiyi şirket sahibinin onayıyla yetkilendirin. Özel veriyi önizlemeye kopyalamayın.

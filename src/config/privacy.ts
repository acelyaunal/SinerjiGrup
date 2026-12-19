type ApprovedPolicy = { version: string; approvedOn: string; paragraphs: readonly string[] };
type PolicySection = { heading: string; text: string };
type PrivacyPage = {
  title: string;
  summary: string;
  sections: readonly PolicySection[];
  source: { label: string; href: string };
  approved?: ApprovedPolicy;
};

export const privacyPages: Record<string, PrivacyPage> = {
  bildirim: {
    title: "Gizlilik bildirimi",
    summary: "Siteyi kullanırken ve Sinerji Group ile iletişime geçerken bilgilerinizin nasıl kullanıldığını öğrenin.",
    sections: [
      { heading: "Site üzerinden iletişim", text: "Mesaj taslağı hazırlama aracı metni tarayıcınızda oluşturur. Taslak site üzerinden gönderilmez. Instagram veya WhatsApp bağlantısını açıp mesaj göndermeyi seçtiğinizde görüşmeyi ilgili platformda başlatırsınız. Bu platformların kendi gizlilik koşulları uygulanır." },
      { heading: "Talep kayıtları", text: "Çevrimiçi talep formu kullanıma açık olduğunda gönderilen bilgiler, talebin değerlendirilmesi, yanıtlanması ve takibi için müşteri ilişkileri sistemine alınır. Talebin türüne göre ilgili ilan referansı da kayda eklenebilir. Kayıtlara görev ve yetkileri kapsamında ilgili personel erişebilir." },
      { heading: "Saklama ve silme", text: "Talep kayıtlarının saklanması; talebin takibi, varsa yasal saklama yükümlülükleri ve uyuşmazlıkların çözümü açısından değerlendirilir. Verilerinizin ne kadar süreyle saklandığını öğrenmek veya silinmesini istemek için kişisel veri başvuru yollarını kullanabilirsiniz." },
    ],
    source: { label: "KVKK — Aydınlatma yükümlülüğü", href: "https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-" },
  },
  aydinlatma: {
    title: "Kişisel veri aydınlatma metni",
    summary: "Çevrimiçi talep formunda toplanan veriler, işleme amaçları ve ilgili kişi hakları.",
    sections: [
      { heading: "Veri toplama yöntemi ve kapsamı", text: "Talep formu açık olduğunda adınız, paylaştığınız telefon veya e-posta adresi, talep metniniz ve varsa ilgili ilan referansı elektronik olarak toplanır. Talebinizin dışındaki kişisel bilgileri, kimlik belgesi görsellerini veya özel nitelikli verileri formda paylaşmayın." },
      { heading: "İşleme amaçları", text: "Bilgiler talebin kayda alınması, sizinle iletişime geçilmesi ve görüşme veya yer gösterme sürecinin takibi için kullanılır. Formda sunuluyorsa pazarlama izni ayrı ve isteğe bağlıdır. Talep göndermek için bu izni vermeniz gerekmez." },
      { heading: "Hukuki sebep, aktarım ve veri sorumlusu", text: "Uygulanacak hukuki sebepler, alıcı grupları ve aktarım amaçları ile veri sorumlusunun resmî bilgileri şirket ve hukuk incelemesinde kesinleştirilecektir. Form kullanıma açık olduğunda işlem öncesinde formda gösterilen onaylı aydınlatma metnini inceleyebilirsiniz." },
      { heading: "İlgili kişi hakları", text: "KVKK’nın 11. maddesi kapsamında verilerinizin işlenip işlenmediğini, hangi amaçla işlendiğini ve aktarıldığı üçüncü kişileri öğrenebilir, yanlış bilgilerin düzeltilmesini ve şartları oluştuğunda silinmesini veya yok edilmesini isteyebilirsiniz." },
    ],
    source: { label: "KVKK — Aydınlatma Tebliği", href: "https://www.kvkk.gov.tr/Icerik/4132/aydinlatma-yukumlulugunun-yerine-getirilmesinde-uyulacak-usul-ve-esaslar-hakkinda-teblig" },
  },
  cerezler: {
    title: "Çerez ve tarayıcı depolama politikası",
    summary: "Personel oturumu ve favori ilanlar için kullanılan tarayıcı özellikleri.",
    sections: [
      { heading: "Personel oturumu", text: "Personel girişi yapılan alanlarda kimlik doğrulama ve oturumun sürdürülmesi için Supabase Auth çerezleri kullanılır. Çerez süreleri oturum yapılandırmasına bağlıdır. Bu çerezleri tarayıcıdan silmeniz personel oturumunu sonlandırabilir." },
      { heading: "Favori ilanlar", text: "Favori ilanların bağlantı kimlikleri, sinerji-property-selections anahtarıyla cihazınızdaki tarayıcının yerel depolamasında saklanır. Bu kayıt otomatik olarak sona ermez. Favorileri tek tek kaldırabilir veya tarayıcı ayarlarından bu sitenin verilerini temizleyebilirsiniz." },
      { heading: "Analitik ve dış bağlantılar", text: "Bu uygulama sürümünde analitik ve pazarlama betikleri çalışmaz. Instagram veya WhatsApp gibi bir dış bağlantıyı açtığınızda ilgili platformun çerez ve gizlilik tercihleri geçerli olur." },
    ],
    source: { label: "KVKK — Çerez uygulamaları rehberi", href: "https://www.kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber" },
  },
  basvuru: {
    title: "Kişisel veri ve izin başvuruları",
    summary: "Verilerinize ilişkin taleplerinizi ve pazarlama iznini geri alma isteğinizi nasıl iletebileceğinizi öğrenin.",
    sections: [
      { heading: "Hangi konularda başvurabilirsiniz?", text: "Verileriniz hakkında bilgi isteme, yanlış bilgileri düzeltme, koşulları varsa silme veya yok etme ve daha önce verdiğiniz pazarlama iznini geri alma taleplerinizi iletebilirsiniz. İzin geri alma talebinizde hangi iletişim kanalına ilişkin tercih değişikliği istediğinizi belirtin." },
      { heading: "Resmî başvuru yöntemi", text: "KVKK kapsamındaki resmî başvurular için Kurumun yayımladığı başvuru usullerini izleyin. Başvuru kanalını öğrenmek için şirketin genel iletişim hattını kullanabilirsiniz. Kimlik bilgilerinizi ve belgelerinizi yalnızca teyit edilmiş uygun başvuru kanalı üzerinden paylaşın." },
      { heading: "Başvuru ve yanıt süresi", text: "KVKK uyarınca usulüne uygun başvurular, talebin niteliğine göre en kısa sürede ve en geç 30 gün içinde sonuçlandırılır. Kurula şikâyet koşulları ve süreleri için Kurumun başvuru rehberine bakabilirsiniz." },
    ],
    source: { label: "KVKK — Başvuru hakkı ve usulleri", href: "https://www.kvkk.gov.tr/Icerik/2062/Basvuru-Hakki" },
  },
};

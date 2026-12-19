export const neighborhoodChecks = [
  {
    slug: "gelincik",
    name: "Gelincik",
    title: "Gelincik Mahallesi’nde kiralık daire ararken",
    summary: "Sinop Merkez’de Gelincik Mahallesi için ev ziyaretini planlayın. Okul saatlerindeki ulaşımı, dairenin cephesini ve eşyalı kiralama koşullarını karşılaştırın.",
    sections: [
      ["Okula giden yolu yürüyün", "Fatih İlkokulu, Ahmet Muhip Dıranas Caddesi’nde. Bu güzergâhı kullanacaksanız binanın girişinden okula kadar yürüyün. Kaldırımın kesildiği noktaları ve karşıya geçerken beklediğiniz süreyi not edin. Aynı yolu okul çıkışında yeniden deneyin."],
      ["Manzarayı odadan kontrol edin", "İlanda deniz manzarası varsa hangi odadan görüldüğünü sorun. Balkonda ayakta gördüğünüz açıyla salonda oturduğunuzdaki açıyı karşılaştırın. Pencereyi açıp kapatarak dışarıdan gelen sesi de kontrol edin."],
      ["Eşyalı ve boş evleri karşılaştırın", "İki evin kira farkını kalmayı düşündüğünüz ay sayısıyla çarpın. Boş ev için eşya ve nakliye giderlerini ayrıca yazın. Eşyalı evde kalacak beyaz eşyaları tek tek sorun ve çalıştıklarını kontrol edin."],
    ],
    sources: [["Fatih İlkokulu · Adres", "https://sinopfatihilkokulu.meb.k12.tr/tema/iletisim.php"]],
  },
  {
    slug: "kefevi",
    name: "Kefevi",
    title: "Kefevi Mahallesi’nde satılık daire incelerken",
    summary: "Sinop Merkez’de Kefevi Mahallesi için konut ziyaretine hazırlanın. Okullar Caddesi ve Selvi Sokak yönündeki rotaları, giriş katını ve kullanım alanını değerlendirin.",
    sections: [
      ["Günlük rotanızı belirleyin", "Sinop Müze Müdürlüğü Okullar Caddesi’nde, belediyenin ek hizmet birimi Selvi Sokak’ta. Bu noktalardan günlük yolunuza uyanı seçin. Daireden çıkıp yürüyüş süresini ölçün. Dönüşte eğim ve basamakların taşıdığınız yükle ne kadar fark yarattığına bakın."],
      ["Yüksek girişte kot farkını görün", "Binanın giriş kapısından daireye kadar kaç basamak bulunduğunu sayın. Sokaktan ve arka cepheden pencere seviyesine bakın. Özellikle yatak odasının ışık ve mahremiyet koşullarını gündüz kontrol edin."],
      ["1+1 dairede yerleşimi ölçün", "Önce yatağın ve dolabın ölçülerini alın. Yatak odasında kapı açıldıktan sonra kalan duvarı ölçün. Ayrı mutfaklı bir evde yemek masası için, açık mutfaklı bir evde ise koltuk ile tezgâh arasındaki geçiş için ne kadar yer kaldığını karşılaştırın."],
    ],
    sources: [
      ["Kültür ve Turizm Bakanlığı · Sinop Müze Müdürlüğü", "https://kvmgm.ktb.gov.tr/TR-44138/sinop-muze-mudurlugu.html"],
      ["Sinop Belediyesi · Ek hizmet birimi", "https://www.sinop.bel.tr/iletisim/?id=2"],
    ],
  },
] as const;

export const checkPath = (slug: string) => `/bilgi-merkezi/mahalle/${slug}`;

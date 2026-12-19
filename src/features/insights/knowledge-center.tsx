import { PropertyIcon } from "@/components/ui/property-icon";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";

const resources = {
  parcel: { href: "https://parselsorgu.tkgm.gov.tr/", label: "TKGM Parsel Sorgu" },
  zoning: { href: "https://www.sinop.bel.tr/haberler/sinop-un-imari-bir-tik-uzaginizda/", label: "Sinop Belediyesi e-İmar açıklaması" },
  earthquake: { href: "https://afad.gov.tr/turkiye-deprem-tehlike-haritasi", label: "AFAD Türkiye Deprem Tehlike Haritası" },
  authority: { href: "https://eids.ticaret.gov.tr/", label: "Ticaret Bakanlığı EİDS" },
};

const guides = [
  {
    id: "ev-alma",
    icon: "home",
    title: "Sinop’ta ev alırken nelere dikkat edilmeli?",
    answer: "Tapudaki taşınmaz bilgilerini, binanın durumunu ve toplam maliyeti ayrı ayrı inceleyin. Konutu görmeye gittiğinizde evden işe, okula veya günlük alışverişe yürüdüğünüz güzergâhı da deneyin.",
    steps: [
      ["İlanı yerinde doğrulayın", "Brüt ve net alanın nasıl hesaplandığını sorun. Kat, giriş kotu, asansör, ısınma sistemi ve kapalı alanları evde gördüklerinizle eşleştirin."],
      ["İlk yıl bütçesini çıkarın", "Satış bedelinin yanında taşınma, tadilat, aidat ve ısınmayı ayrı kalemlere yazın. Bir kalemin tutarını bilmiyorsanız hangi belgeyle doğrulayacağınızı not edin."],
      ["Binayı ve günlük rotayı inceleyin", "Sinop Merkez’de kıyıya yakınlık kadar yokuşu, merdiveni ve parkı da yerinde değerlendirin. Binanın güvenliği hakkında karar vermek için yapı özelinde uzman görüşü alın."],
    ],
    sources: [resources.earthquake],
    link: { href: "/bolgeler/merkez", label: "Sinop Merkez rehberini açın" },
  },
  {
    id: "arsa-alma",
    icon: "land",
    title: "Sinop’ta arsa veya tarla almadan önce ne araştırılmalı?",
    answer: "İlk adım ilçe, mahalle veya köy, ada ve parsel bilgilerini eşleştirmektir. Ardından planlanan kullanımın koşullarını yetkili idareden öğrenin ve parselin ulaşımını yerinde inceleyin.",
    steps: [
      ["Doğru parseli bulun", "TKGM Parsel Sorgu ile haritadaki konumu kontrol edin. Arazi ziyaretinde gördüğünüz sınırlar konusunda tereddüt varsa yetkili bir uzmandan teyit isteyin."],
      ["İmar durumunu kullanım amacına göre sorun", "Konut yapma, tarımsal kullanım ve mevcut yapıyı kullanma için farklı sorular hazırlayın. Sinop Belediyesi e-İmar ekranı ön inceleme içindir. İşlem kararı için ilgili idareden güncel yazılı bilgi isteyin."],
      ["Yol ve altyapıyı ayrı teyit edin", "Parselin son yol bağlantısını, yağışlı havada erişimi ve su, elektrik, internet gibi ihtiyaçları ayrı değerlendirin. Bağlantı ve maliyetleri ilgili kurumlardan sorun."],
    ],
    sources: [resources.parcel, resources.zoning],
    link: { href: "/gayrimenkul/arsa-arazi", label: "Arsa ve arazi portföyünü inceleyin" },
  },
  {
    id: "satis-hazirligi",
    icon: "list",
    title: "Gayrimenkulü satışa hazırlarken nereden başlanır?",
    answer: "Güncel taşınmaz bilgilerini, açıklayıcı fotoğrafları ve karşılaştırılabilir ilanları bir dosyada toplayın. Görüşme takvimini ve ilanı kimin yöneteceğini baştan belirleyin.",
    steps: [
      ["İlan bilgilerini belgeyle eşleştirin", "Alan, kat, kullanım durumu ve taşınmaz türünü kontrol edin. Kişisel belgeleri ve açık adresi herkese açık görsellere veya açıklamaya eklemeyin."],
      ["Fiyat beklentisini karşılaştırılabilir ilanlarla tartın", "Aynı mahallede, benzer kullanım ve alan ölçüsüne sahip ilanları değerlendirin. İstenen fiyatları gerçekleşmiş satış bedeli olarak kullanmayın."],
      ["İlan ve gösterim sürecini planlayın", "Fotoğraflarda odaları ve ortak alanları anlaşılır sıraya koyun. İlanı aracı yayımlayacaksa geçerli yetkiyi resmî EİDS kanallarından teyit edin."],
    ],
    sources: [resources.authority],
    link: { href: "/portfoy-basvurusu", label: "Portföy başvurusunu inceleyin" },
  },
] as const;

const stepIcons = ["list", "coins", "pin"] as const;

export function KnowledgeCenter() {
  return <section className="knowledge-topics" id="kontrol-listeleri" aria-labelledby="knowledge-topics-title">
    <Heading id="knowledge-topics-title" className="sr-only">Sık sorulan konular</Heading>
    <div className="knowledge-article">
      {guides.map(guide => <details key={guide.id} id={guide.id} className="knowledge-guide" open={guide.id === "ev-alma"}>
        <summary><PropertyIcon name={guide.icon} /><Heading as="h3">{guide.title}</Heading></summary>
        <div className="knowledge-guide-body">
          <Text className="knowledge-lead">{guide.answer}</Text>
          <ol className="knowledge-steps">
            {guide.steps.map(([title, detail], index) => <li key={title}>
              <PropertyIcon name={stepIcons[index]} />
              <div><Heading as="h4" size="title">{title}</Heading><Text>{detail}</Text></div>
            </li>)}
          </ol>
          <div className="knowledge-resources">
            <Heading as="h4" size="title">Başvurulacak kaynaklar</Heading>
            <ul className="knowledge-sources">
              {guide.sources.map(source => <li key={source.href}><a href={source.href}>{source.label}</a></li>)}
            </ul>
            <ButtonLink href={guide.link.href} variant="text">{guide.link.label} <span aria-hidden="true">↗</span></ButtonLink>
          </div>
        </div>
      </details>)}

      <details id="ilce-secimi" className="knowledge-guide">
        <summary><PropertyIcon name="pin" /><Heading as="h3">Sinop’ta hangi ilçeden başlamalı?</Heading></summary>
        <div className="knowledge-guide-body">
          <Text className="knowledge-lead">Önce her hafta gitmeniz gereken yerleri belirleyin.</Text>
          <Text>Sinop Merkez, Gerze ve Ayancık rehberlerinde kıyı ve günlük ulaşımı, Boyabat rehberinde ise ilçe merkezi ile çevre yerleşimlere erişimi inceleyebilirsiniz. Bütçenizi ve konut türünü belirledikten sonra güncel portföyü ilçeye göre süzün.</Text>
          <div className="home-actions">
            <ButtonLink href="/bolgeler#ilceler" variant="text">Dokuz ilçe rehberine göz atın</ButtonLink>
            <ButtonLink href="/gayrimenkul" variant="text">Güncel portföyü inceleyin</ButtonLink>
          </div>
        </div>
      </details>
      <details id="tapu-belgeleri" className="knowledge-guide">
        <summary><PropertyIcon name="book" /><Heading as="h3">Tapu işlemi için belge listesi nereden öğrenilir?</Heading></summary>
        <div className="knowledge-guide-body">
          <Text>İşlem türünü ve varsa temsil durumunu tapu müdürlüğüne bildirerek dosyanıza uygun güncel belge listesini isteyin. Randevu öncesi taşınmaz bilgilerini satıcıyla karşılaştırın ve belgeleri yalnızca ilgili işlem kanalları üzerinden paylaşın.</Text>
        </div>
      </details>
      <details id="konut-arsa-karsilastirma" className="knowledge-guide">
        <summary><PropertyIcon name="scale" /><Heading as="h3">Yatırım için konut ile arsa nasıl karşılaştırılır?</Heading></summary>
        <div className="knowledge-guide-body">
          <Text>İki seçenek için de satın alma bedelini, kullanım amacınızı ve elde tutma süresini yazın. Konutta bakım, aidat ve olası boş kalma süresini, arsada ise erişim, altyapı ve planlanan kullanımın koşullarını ayrı kalemler olarak değerlendirin.</Text>
        </div>
      </details>
    </div>
    <nav className="knowledge-destinations" aria-label="Bilgi Merkezi kaynakları">
      <div>
        <PropertyIcon name="list" />
        <div><Heading as="h3">Kontrol listeleri</Heading><Text>Ev, arsa ve satış hazırlığı için adım adım rehberler.</Text>
          <ButtonLink href="#kontrol-listeleri" variant="text">Listelere göz atın <span aria-hidden="true">→</span></ButtonLink></div>
      </div>
      <div>
        <PropertyIcon name="book" />
        <div><Heading as="h3">Bölge rehberleri</Heading><Text>Sinop’un ilçeleri, ulaşım ve günlük yaşam.</Text>
          <ButtonLink href="/bolgeler" variant="text">Rehberlere göz atın <span aria-hidden="true">→</span></ButtonLink></div>
      </div>
    </nav>
  </section>;
}

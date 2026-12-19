# GEO ve AEO denetimi

## Bulgular

| Konu | Durum |
| --- | --- |
| Varlık | Marka, tarihsel kuruluş kaynağı ve talep kanalları için tek yapılandırma var. Google İşletme Profili, Place ID, kapsam ve mesleki deneyim alanları doğrulandıklarında görünür içeriğe bağlanır. |
| İçerik | Hizmet dizini neyin yayımlandığını doğrudan açıklıyor. Kaynaklı rehberler, piyasa verisi ve bölge kapsamı editoryal onayla açılır. |
| Crawler | `SEO_AI_SEARCH=true` yalnızca dizine açık canonical üretimde OAI-SearchBot ve PerplexityBot erişimine izin verir. GPTBot ve Google-Extended engeli bağımsızdır. |
| Ölçüm | Üretim mülkleri ve izinli istatistikler henüz yok. Yapay görünürlük skoru kullanılmaz. |

Google Search, AI Overviews ve AI Mode için Search Central’ın dizine uygunluk ve snippet rehberini esas alın. Ayrı AI sitemap veya özel şema gerekmez. Google Search Console toplam web performansına ek olarak özel Search Generative AI raporu sunuyor. AI Overviews ve AI Mode gösterimleri ile doğrulanmış hesapta çıkan tıklama, TO ve sorgu gruplarını ayrı izleyin. Google-Extended farklı bir ürün denetimidir. Bing’de klasik dizin açık kalabilir. Varsayılan Bingbot noarchive, Microsoft belgesine göre eğitim kullanımını ve Copilot/Bing AI yanıtlarına dahil edilmeyi engeller. Copilot açılışı için bu ortak denetim ve şirketin eğitim tercihi birlikte karara bağlanmalı. Hesapta sunuluyorsa AI Performance alıntı raporunu kullanın. Alıntı sayısı oturum veya dönüşüm yerine geçmez. [Google AI özellikleri](https://developers.google.com/search/docs/appearance/ai-features) · [Google crawler dizini](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) · [Google AI performans raporu](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports) · [Aralık 2026 Google rapor güncellemesi](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights) · [Bing içerik kullanımı](https://blogs.bing.com/webmaster/2023/9/Announcing-new-options-for-webmasters-to-control-usage-of-their-content-in-Bing-Chat/) · [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)

ChatGPT Search ve Perplexity için arama botu erişimini şirket tercihine göre açın. Kullanıcı tetiklemeli getiriciler ve eğitim botları farklı amaçlara sahiptir. CDN ve güvenlik duvarında yalnız resmî IP aralıkları ve belgelenen kimlik doğrulaması bir arada değerlendirilmeli. Bot adı tek başına kimlik kanıtı değildir. Üretim alanında robots, yönlendirme, normal sayfada erişim ve admin/draft isteklerinde yetki engeli ayrı ayrı kontrol edilmeli. Yerel test canlı CDN veya duvar davranışını doğrulamaz. `llms.txt` için takip maliyetini ve tüketici desteğini değerlendirdik. Mevcut kaynaklar sitemap ve görünür kaynak metinlerine ayrıldı. [OpenAI botları](https://developers.openai.com/api/docs/bots) · [Perplexity crawler belgeleri](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)

## Ölçüm

Haftalık Google ve Bing gösterimleri, marka sorguları, genel organik tıklama ve dizin kapsamı. Aylık GBP görünümü, yol tarifi, arama ve site tıklaması. İzinli oturumlarda AI referrer alanı ve açık kampanya etiketiyle kümelenmiş yönlendirme, bilinmeyen kaynaklar ayrı tutulur. CRM’de danışmanlık ve ilan talebini yalnız gerçekten kabul edilmiş başvurulardan sayın. Tekilleştirme ve dönem tanımı sabit kalmalı. Ham arama sorgusu, müşteri verisi, e-posta, telefon veya serbest form metni gönderilmez.

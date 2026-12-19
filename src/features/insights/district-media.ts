import { inceburunPhoto, merkezPhoto, photoLicense } from "@/features/home/editorial";

export type DistrictMedia = {
  src: string;
  alt: string;
  source: string;
  author: string;
  license: string;
  licenseLabel: string;
};

function commons(slug: string, file: string, alt: string, author: string, version: "by-sa/3.0" | "by-sa/4.0" | "by-sa/2.0" | "by/2.0" | "by/2.5"): DistrictMedia {
  return {
    src: `/media/bolgeler/${slug}.webp`,
    alt,
    source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`,
    author,
    license: `https://creativecommons.org/licenses/${version}/`,
    licenseLabel: version.replace("by-sa/", "CC BY-SA ").replace("by/", "CC BY "),
  };
}

export const districtMedia: Record<string, DistrictMedia> = {
  merkez: { ...merkezPhoto, src: "/media/sinop-merkez-960.webp", license: photoLicense, licenseLabel: "CC BY-SA 4.0" },
  ayancik: commons("ayancik", "Kuğu Yalısı, Ayancık- a small taste of paradise - panoramio.jpg", "Ayancık Kuğu Yalısı kıyısı", "deut316", "by-sa/3.0"),
  boyabat: commons("boyabat", "Castle of Boyabat, Province of Sinop, Turkey.jpg", "Kayalık tepenin üzerindeki Boyabat Kalesi", "Babbsack", "by-sa/3.0"),
  dikmen: commons("dikmen-koy", "Görümcek, Dikmen'den bir görüntü.jpg", "Dikmen ilçesindeki Görümcek köyü", "Chawol", "by-sa/2.0"),
  duragan: {
    ...commons("duragan", "Durağan.jpg", "Durağan ilçe merkezinin görünümü", "Riddik 57", "by-sa/4.0"),
    license: "https://artlibre.org/licence/lal/en/",
    licenseLabel: "Free Art License",
  },
  erfelek: commons("erfelek", "Erfelek tatlıca şelaleleri.jpg", "Erfelek Tatlıca Şelaleleri", "Erturkercin", "by-sa/4.0"),
  gerze: commons("gerze", "Gerze Sinop - 21426140633.jpg", "Gerze Limanı ve balıkçı tekneleri", "Ömer Ünlü", "by/2.0"),
  sarayduzu: commons("sarayduzu-koy", "Uluköy - panoramio.jpg", "Saraydüzü ilçesindeki Uluköy", "akcakoca_57", "by-sa/3.0"),
  turkeli: commons("turkeli-koy", "Gündoğdu-Kirtoz Genel Görünüm.jpeg", "Türkeli ilçesindeki Gündoğdu köyü", "Candaro", "by/2.5"),
};


export const districtPlaceMedia: Partial<Record<string, DistrictMedia>> = {
  "İnceburun Feneri": { ...inceburunPhoto, src: "/media/sinop-inceburun-960-v1.avif", license: photoLicense, licenseLabel: "CC BY-SA 4.0" },
  "Hamsilos Tabiat Parkı": commons("hamsilos", "Sinop Hamsilos fiyort.jpg", "Hamsilos Koyu", "Ayşe Kasab", "by-sa/4.0"),
  "Akgöl Yaylası": commons("ayancik-akgol", "Akgöl Tabiat Parkı.jpg", "Ormanla çevrili Ayancık Akgöl Tabiat Parkı", "Egalmak", "by-sa/4.0"),
  "Ayancık kıyısı ve iskele": commons("ayancik-iskele", "Sinop-Ayancik-Iskele.jpg", "Ayancık’ın eski liman iskelesi", "EmrahYagiz", "by-sa/4.0"),
  "Gerze Limanı": districtMedia.gerze,
  "Boyabat Kalesi": commons("boyabat-kale", "Boyabat Kalesi 9039.jpg", "Boyabat Kalesi’nin taş surları", "Dosseman", "by-sa/4.0"),
  "Salar Köyü Kaya Mezarları": commons("salar-kaya-mezarlari", "Boyabat rock-cut tomb, built in the 7th century BC by the Paphlagonians, located in the village of Salar near Boyabat, Sinop Province, Turkey - 52826228162.jpg", "Salar köyündeki kaya mezarının cephesi", "Carole Raddato", "by-sa/2.0"),
  "Tatlıca Şelaleleri Tabiat Parkı": districtMedia.erfelek,
};

export const districtFlavorMedia: Partial<Record<string, DistrictMedia>> = {
  "Sinop mantısı": commons("sinop-mantisi", "Sinop manti.jpg", "Cevizle servis edilen Sinop mantısı", "E4024", "by-sa/4.0"),
  "Sinop lakerdası": commons("lakerda", "Torik lakerda.jpg", "Torik lakerda sunum örneği", "E4024", "by-sa/4.0"),
};

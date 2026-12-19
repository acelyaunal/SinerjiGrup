import districts from "../../../research/sinop-ilce-icerikleri/04_YAPISAL_VERI/ilceler.json";
import foods from "../../../research/sinop-ilce-icerikleri/04_YAPISAL_VERI/yemekler.json";
import sources from "../../../research/sinop-ilce-icerikleri/04_YAPISAL_VERI/kaynaklar.json";
import { districtPlaces, type DistrictSlug } from "./district-content";

const researchHistory: Record<DistrictSlug, readonly number[]> = {
  merkez: [0, 1],
  ayancik: [],
  boyabat: [1, 2],
  dikmen: [],
  duragan: [],
  erfelek: [],
  gerze: [],
  sarayduzu: [2],
  turkeli: [],
};

const selectedPlaces: Partial<Record<DistrictSlug, readonly string[]>> = {
  merkez: ["Sinop Kalesi ve surları", "Pervane Medresesi ve Alâeddin Camii", "İnceburun Feneri", "Arkeoloji Müzesi ve Balatlar"],
  ayancik: ["Ayancık kıyısı ve iskele", "Çangal ormanları"],
  boyabat: ["Boyabat Bazalt Kayalıkları", "Boyabat tarihî konut dokusu"],
  dikmen: ["Güzelceçay (Kanlıçay) vadisi", "Saray Camii"],
  duragan: ["Durakhan Kervansarayı", "Gökırmak vadi çevresi"],
  erfelek: ["Karasu vadisi", "Uzun Türbe ve diğer yerel ziyaret noktaları"],
  gerze: ["Gürfındık–Bozarmut yaylası"],
  sarayduzu: ["Geleneksel köy evleri ve çeşmeler", "Cuma Köyü Camii"],
  turkeli: ["Türkeli sahil şeridi"],
};

export function districtResearch(district: DistrictSlug) {
  const slug = district === "merkez" ? "sinop-merkez" : district;
  const profile = districts.find(entry => entry.slug === slug);
  if (!profile) throw new Error(`İlçe araştırma kaydı eksik: ${district}`);

  const approvedNames = selectedPlaces[district] ?? [];
  const places = [
    ...districtPlaces[district],
    ...profile.places.filter(place => approvedNames.includes(place.name)).map(place => ({
      name: place.name,
      description: place.description,
      source: place.source_url,
    })),
  ];

  const cuisine = foods.filter(food => profile.food_ids.includes(food.id) &&
    (food.id !== "boyabat-sirik-kebabi" || district === "boyabat")).map(food => ({
    ...food,
    local: food.id === "boyabat-sirik-kebabi",
    details: food.id === "sinop-mantisi"
      ? "Küçük hamur parçalarının iç harçla doldurulduğu, cevizli sunumuyla bilinen yöresel mantı."
      : food.id === "karadeniz-balik"
        ? "Kıyı mutfağında balık türü ve pişirme biçimi mevsime ve ava göre değişir."
        : food.details,
    links: food.sources.flatMap(key => {
      const href = sources[key as keyof typeof sources];
      return href ? [{ href, label: key === "boyabat_kebap" ? "TÜRKPATENT tescili" : "Sinop Valiliği mutfak rehberi" }] : [];
    }),
  }));

  return { ...profile, history: profile.history.filter((_, index) => researchHistory[district].includes(index)), places, cuisine };
}

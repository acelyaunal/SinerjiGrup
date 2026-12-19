import { writeFile } from "node:fs/promises";
import { intakeProperties } from "../src/features/property/local-intake.ts";

const rows = intakeProperties.map(({ reference, title, images }) => {
  const cover = images[0].src.split("/").at(-1);
  return `| [${reference}](./${reference}/) | ${title} | [Kapak](./${reference}/${cover}.webp) | ${images.length} |`;
});
await writeFile(new URL("../data/ilanlar/README.md", import.meta.url), [
  "# Sinop ilanları",
  "",
  `${rows.length} ilan ve ${intakeProperties.reduce((total, entry) => total + entry.images.length, 0)} galeri görseli. İlan numarası galeri klasörünü açar. Kayıtlar yayın onayı bekleyen taslaklardır.`,
  "",
  "[İlan açıklamaları, fiyatları ve galeri sırası](../../src/features/property/local-intake.ts)",
  "",
  "| İlan no | Başlık | Önizleme | Görsel sayısı |",
  "| --- | --- | --- | ---: |",
  ...rows,
  "",
  "İlan adıyla saklanan eski kapaklar ve kaynak PNG dosyaları arşiv amaçlıdır. Galeri sayısına dahil edilmez.",
  "",
].join("\n"));

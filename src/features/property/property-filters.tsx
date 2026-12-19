import { PropertyIcon } from "@/components/ui/property-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { categories, commercialCategories, deals, districts, heatingOptions, landCategories, roomOptions, zoningOptions } from "./model";
import { listingHref, type Collection, type Criteria, sortOptions } from "./search";

function SelectFilter({ name, label, options, value }: { name: string; label: string; options: readonly string[]; value?: string }) {
  const labelId = `property-filter-${name}-label`;
  return <label className="search-control"><span id={labelId}>{label}</span><select aria-labelledby={labelId} name={name} defaultValue={value ?? ""}>
    <option value="">Tümü</option>{options.map((option) => <option key={option}>{option}</option>)}
  </select></label>;
}

function Range({ title, min, max, criteria }: { title: string; min: "min" | "brutMin" | "netMin"; max: "max" | "brutMax" | "netMax"; criteria?: Criteria }) {
  return <fieldset className="search-price"><legend>{title}</legend><div>
    <input type="number" min={0} max={999999999999} name={min} aria-label={`${title} alt sınırı`} placeholder="En az" defaultValue={criteria?.[min]} />
    <input type="number" min={0} max={999999999999} name={max} aria-label={`${title} üst sınırı`} placeholder="En çok" defaultValue={criteria?.[max]} />
  </div></fieldset>;
}

export function PropertyFilters({ path, criteria, collection }: { path: string; criteria?: Criteria; collection?: Collection }) {
  const advancedCount = [
    criteria?.mahalle, criteria?.brutMin ?? criteria?.brutMax, criteria?.netMin ?? criteria?.netMax,
    criteria?.oda, criteria?.yas, criteria?.kat, criteria?.isitma, criteria?.esya, criteria?.imar,
  ].filter(value => value !== undefined && value !== "").length;
  const count = advancedCount + [
    collection?.deal ? undefined : criteria?.islem, criteria?.tur, criteria?.ilce, criteria?.min ?? criteria?.max,
  ].filter(value => value !== undefined).length;

  return <form action={path + "#sonuclar"} method="get" className="property-filters" aria-labelledby="property-filter-title">
    <div className="property-filter-header">
      <h2 id="property-filter-title"><PropertyIcon name="filter" /> İlan filtreleri</h2>
      {count > 0 && <span className="property-filter-count">{count} etkin filtre</span>}
    </div>
    {criteria?.gorunum === "liste" && <input type="hidden" name="gorunum" value="liste" />}
    {criteria?.sirala && criteria.sirala !== "yeni" && <input type="hidden" name="sirala" value={criteria.sirala} />}
    <div className="property-filter-grid property-filter-primary">
      {!collection?.deal && <SelectFilter name="islem" label="İşlem" options={deals} value={criteria?.islem} />}
      <SelectFilter name="tur" label="Kategori" options={collection?.kind === "land" ? landCategories : collection?.kind === "commercial" ? commercialCategories : categories} value={criteria?.tur} />
      <SelectFilter name="ilce" label="İlçe" options={districts} value={criteria?.ilce} />
      <Range title="Fiyat aralığı (TL)" min="min" max="max" criteria={criteria} />
    </div>
    <div className="property-filter-actions">
      <ButtonLink href={path} variant="text">Filtreleri temizle</ButtonLink>
      <Button type="submit"><PropertyIcon name="search" /> Filtreleri uygula</Button>
    </div>
    <details className="property-filter-more" open={advancedCount > 0}>
      <summary>Gelişmiş filtreler{advancedCount > 0 && <span className="property-filter-count">{advancedCount}</span>}</summary>
      <div className="property-filter-grid">
        <label className="search-control"><span>Mahalle</span><input name="mahalle" maxLength={80} placeholder="Mahalle adı" defaultValue={criteria?.mahalle} /></label>
        <Range title="Brüt alan (m²)" min="brutMin" max="brutMax" criteria={criteria} />
        {collection?.kind !== "land" && <>
          <Range title="Net alan (m²)" min="netMin" max="netMax" criteria={criteria} />
          {collection?.kind !== "commercial" && <SelectFilter name="oda" label="Oda sayısı" options={roomOptions} value={criteria?.oda} />}
          <label className="search-control"><span>En fazla bina yaşı</span><input type="number" min={0} max={999} name="yas" defaultValue={criteria?.yas} /></label>
          <label className="search-control"><span>Bulunduğu kat</span><input type="number" min={-999} max={999} name="kat" defaultValue={criteria?.kat} /></label>
          <SelectFilter name="isitma" label="Isıtma" options={heatingOptions} value={criteria?.isitma} />
          <label className="search-control"><span>Eşya durumu</span><select name="esya" defaultValue={criteria?.esya ?? ""}>
            <option value="">Tümü</option><option value="esyalı">Eşyalı</option><option value="esyasız">Eşyasız</option>
          </select></label>
        </>}
        {collection?.kind !== "commercial" && <SelectFilter name="imar" label="İmar durumu" options={zoningOptions} value={criteria?.imar} />}
      </div>
    </details>
  </form>;
}

export function PropertySort({ path, criteria }: { path: string; criteria: Criteria }) {
  return (
    <details className="property-sort">
      <summary><span>Sıralama</span> {sortOptions[criteria.sirala]}</summary>
      <nav aria-label="Sıralama seçenekleri">
        {Object.entries(sortOptions).map(([value, label]) => (
          <a key={value} rel="nofollow" aria-current={criteria.sirala === value ? "true" : undefined}
            href={listingHref(path, criteria, { sirala: value as Criteria["sirala"], sayfa: undefined }) + "#sonuclar"}>
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}

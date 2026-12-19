import { ContactIcon } from "@/components/layout/contact-icon";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Button } from "@/components/ui/button";
import { categories, deals, districts } from "@/features/property/model";

export function PropertySearch() {
  return (
    <form action="/gayrimenkul#sonuclar" method="get" className="home-search" aria-label="Gayrimenkul arama">
      <fieldset className="home-search-deal">
        <legend>İşlem</legend>
        <div className="home-search-options">
          {["", ...deals].map(value => (
            <label key={value}>
              <input className="sr-only" type="radio" name="islem" value={value} defaultChecked={value === ""} />
              <span>{value || "Tümü"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="search-control" htmlFor="tur"><span>Gayrimenkul türü</span>
        <div className="home-search-select"><PropertyIcon name="building" /><select id="tur" name="tur"><option value="">Tüm türler</option>{categories.map(value => <option key={value}>{value}</option>)}</select></div>
      </label>
      <label className="search-control" htmlFor="ilce"><span>İlçe</span>
        <div className="home-search-select"><ContactIcon name="location" /><select id="ilce" name="ilce"><option value="">Tüm ilçeler</option>{districts.map(value => <option key={value}>{value}</option>)}</select></div>
      </label>
      <Button type="submit"><PropertyIcon name="search" />Portföyde ara</Button>
      <details className="home-search-more">
        <summary>Mahalle ve fiyat</summary>
        <div className="home-search-advanced">
          <label className="search-control" htmlFor="mahalle"><span>Mahalle</span>
            <input id="mahalle" name="mahalle" maxLength={80} placeholder="Mahalle adı" />
          </label>
          <fieldset className="search-price">
            <legend>Fiyat aralığı (TL)</legend>
            <div>
              <input type="number" min={0} max={999999999999} name="min" aria-label="En düşük fiyat" placeholder="En az" />
              <input type="number" min={0} max={999999999999} name="max" aria-label="En yüksek fiyat" placeholder="En çok" />
            </div>
          </fieldset>
        </div>
      </details>
    </form>
  );
}

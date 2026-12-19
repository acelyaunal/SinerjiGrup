"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { categories } from "@/features/property/model";
import { instagram } from "@/config/company";

const subscribeToHydration = () => () => {};
const clientReady = () => true;
const awaitingHydration = () => false;

const variants = {
  property: { draftLabel: "Konum", labels: ["İlçe veya mahalle", "Gayrimenkul türü"], opening: "Merhaba, gayrimenkulüm için bir görüşme talep etmek istiyorum." },
  consultation: { labels: ["Görüşme konusu", "Kısaca ihtiyacınız"], opening: "Merhaba, bir danışmanlık görüşmesi hakkında bilgi almak istiyorum." },
  portfolio: { labels: ["İlçe veya mahalle", "Gayrimenkul türü ve işlem"], opening: "Merhaba, mülkümün portföy için değerlendirilebilmesi hakkında bilgi almak istiyorum." },
} as const;

export function ConsultationForm({ variant = "property", listing, editorial = false, topics, descriptionLimit }: { variant?: keyof typeof variants; editorial?: boolean; topics?: readonly string[]; descriptionLimit?: number; listing?: { reference: string; viewing: boolean; demo: boolean } }) {
  const config = variants[variant];
  const ready = useSyncExternalStore(subscribeToHydration, clientReady, awaitingHydration);
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState("");

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const district = (fields.namedItem("consult-district") as HTMLInputElement | HTMLSelectElement).value.trim();
    const property = (fields.namedItem("consult-property") as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value.trim();
    if (!district || !property) {
      setCopied("Her iki alanı da doldurun.");
      return;
    }
    const intro = listing
      ? `Merhaba, ${listing.reference} referanslı ilan ${listing.viewing ? "için yerinde görme talebim var" : "hakkında bilgi almak istiyorum"}.`
      : config.opening;
    setDraft(`${intro}\n${"draftLabel" in config ? config.draftLabel : config.labels[0]}: ${district}\n${config.labels[1]}: ${property}`);
    setCopied(listing?.demo ? "Demo mesaj taslağı hazır." : "Mesaj taslağı hazır. Kopyalayıp Instagram üzerinden paylaşabilirsiniz.");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied("Taslak kopyalandı.");
    } catch {
      setCopied("Taslağı seçip elle kopyalayabilirsiniz.");
    }
  }

  return (
    <div className="home-consultation-form">
      <noscript><p>Mesaj taslağı için JavaScript’i etkinleştirin veya {listing?.demo ? "demo taslağına dönmek için JavaScript’i etkinleştirin" : <a href={instagram}>Instagram üzerinden iletişime geçin</a>}.</p></noscript>
      <form method="post" onSubmit={prepare} onChange={() => { setDraft(""); setCopied(""); }}>
        {topics ? <div className="sg-field">
          <label htmlFor="consult-district">{config.labels[0]} <span aria-hidden="true">*</span></label>
          <select id="consult-district" name="consult-district" defaultValue="" required>
            <option value="" disabled>Konu seçin</option>
            {topics.map(topic => <option key={topic}>{topic}</option>)}
          </select>
        </div> : <FormField id="consult-district" name="consult-district" label={config.labels[0]} required maxLength={80} placeholder={editorial ? "Örn. Sinop Merkez" : undefined} />}
        {topics ? <FormField id="consult-property" name="consult-property" label={config.labels[1]} required multiline rows={descriptionLimit ? 4 : 2}
          maxLength={descriptionLimit ?? 400} placeholder="İhtiyacınızı kısaca belirtin…"
          onChange={descriptionLimit ? event => setDescriptionLength(event.currentTarget.value.length) : undefined}
          aria-describedby={descriptionLimit ? "consult-description-count" : undefined} /> : editorial ? (
          <div className="sg-field">
            <label htmlFor="consult-property">{config.labels[1]} <span aria-hidden="true">*</span></label>
            <select id="consult-property" name="consult-property" defaultValue="" required>
              <option value="" disabled>Tür seçin</option>
              {categories.map(label => <option key={label}>{label}</option>)}
            </select>
          </div>
        ) : <FormField id="consult-property" name="consult-property" label={config.labels[1]} required maxLength={80} />}
        {topics && descriptionLimit && <p id="consult-description-count" className="consultation-character-count">
          <span className="sr-only">Karakter sayısı </span>{descriptionLength} / {descriptionLimit}
        </p>}
        <Button className={editorial ? "home-gold" : undefined} type="submit" disabled={!ready}>Mesaj taslağı hazırla <span aria-hidden="true">↗</span></Button>
      </form>
      <div role="status">{copied}</div>
      {draft && (
        <div className="home-draft">
          <FormField id="consult-draft" label="Mesaj taslağınız" multiline value={draft} readOnly />
          <div className="home-actions"><Button onClick={copyDraft} variant="outline">Taslağı kopyala</Button>{!listing?.demo && <ButtonLink href={instagram} variant="text">Instagram’ı aç <span aria-hidden="true">↗</span></ButtonLink>}</div>
        </div>
      )}
    </div>
  );
}

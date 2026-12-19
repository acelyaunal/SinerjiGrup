"use client";

import { PropertyPhoto } from "@/components/property/property-photo";
import { useId, useRef, useState } from "react";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Button } from "@/components/ui/button";
import type { PropertyImage } from "./model";

export function Gallery({ images, title }: { images: readonly PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const image = images[index];
  if (!image) return <p className="property-missing-image">Bu ilana ait fotoğraf bulunmuyor.</p>;

  const multiple = images.length > 1;
  function move(direction: number) {
    setIndex((previous) => (previous + direction + images.length) % images.length);
  }

  function openGallery(button: HTMLButtonElement) {
    opener.current = button;
    dialog.current?.showModal();
    setExpanded(true);
  }

  return <section className="property-gallery" data-mosaic={images.length > 2} aria-label="İlan fotoğrafları">
    <figure className="property-gallery-lead">
      <div className="property-gallery-stage">
      <button type="button" className="property-main-photo property-gallery-trigger"
        aria-label={`Fotoğrafı büyüt: ${image.alt}`} aria-haspopup="dialog" onClick={event => openGallery(event.currentTarget)}>
        <PropertyPhoto src={image.src} alt="" fill sizes="(min-width: 80rem) 880px, (min-width: 60rem) 65vw, 100vw"
          loading={index === 0 ? "eager" : undefined} fetchPriority={index === 0 ? "high" : undefined} />
        <span className="property-gallery-open" aria-hidden="true"><PropertyIcon name="photo" /> {index + 1} / {images.length}</span>
      </button>
      {multiple && <>
        <button type="button" className="property-gallery-arrow" aria-label="Önceki fotoğraf" onClick={() => move(-1)}>‹</button>
        <button type="button" className="property-gallery-arrow property-gallery-arrow-next" aria-label="Sonraki fotoğraf" onClick={() => move(1)}>›</button>
      </>}
      </div>
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
    <ul className="property-gallery-strip" aria-label="Fotoğraf seçin">
      {images.slice(1, 6).map((entry, offset) => {
        const position = offset + 1;
        return <li key={position}>
        <button type="button" aria-label={`${position + 1}. fotoğraf: ${entry.alt}`} aria-pressed={index === position} onClick={() => setIndex(position)}>
          <PropertyPhoto src={entry.src} alt="" width={320} height={200} sizes="(min-width: 60rem) 16vw, (min-width: 48rem) 22vw, 30vw" />
        </button>
      </li>;
      })}
      <li className="property-gallery-all"><button type="button" aria-haspopup="dialog" onClick={event => openGallery(event.currentTarget)}>
        <PropertyIcon name="photo" /><span>Tüm fotoğraflar ({images.length})</span>
      </button></li>
    </ul>
    <dialog className="sg-dialog property-gallery-dialog" ref={dialog} aria-labelledby={titleId} onClose={() => {
      setExpanded(false);
      opener.current?.focus();
    }} onKeyDown={(event) => {
      if (!multiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }}>
      <header className="property-gallery-toolbar">
        <h2 id={titleId}>{title}</h2>
        <form method="dialog"><Button variant="outline" type="submit" autoFocus>Kapat <span aria-hidden="true">×</span></Button></form>
      </header>
      <div className="property-full-photo">
        {expanded && <PropertyPhoto src={image.src} alt={image.alt} fill sizes="100vw" />}
      </div>
      <div className="property-gallery-toolbar property-gallery-navigation">
        {multiple && <Button variant="outline" onClick={() => move(-1)} aria-label="Önceki fotoğraf">←</Button>}
        <p aria-live="polite"><span>{index + 1} / {images.length}</span>{image.caption && <small>{image.caption}</small>}</p>
        {multiple && <Button variant="outline" onClick={() => move(1)} aria-label="Sonraki fotoğraf">→</Button>}
      </div>
    </dialog>
  </section>;
}

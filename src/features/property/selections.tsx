"use client";

import { useState, useSyncExternalStore } from "react";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Button, ButtonLink } from "@/components/ui/button";

const key = "sinerji-property-selections";
const changeEvent = "sinerji-selections-updated";
const fallback = '{"favorites":[]}';
type Selections = { favorites: string[] };
let current = fallback;
let memoryOnly = false;

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

function snapshot() {
  if (memoryOnly) return current;
  try { return localStorage.getItem(key) ?? fallback; } catch { return current; }
}

function parse(raw: string): Selections {
  try {
    const data = JSON.parse(raw);
    const slugs = (value: unknown, limit: number) => Array.isArray(value)
      ? [...new Set(value.filter((entry): entry is string => typeof entry === "string" && /^[a-z0-9-]{1,64}$/.test(entry)))].slice(0, limit)
      : [];
    return { favorites: slugs(data?.favorites, 60) };
  } catch {
    return { favorites: [] };
  }
}

function useSelections() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return { ...parse(raw ?? fallback), ready: raw !== null };
}

function save(value: Selections) {
  current = JSON.stringify(value);
  try { localStorage.setItem(key, current); memoryOnly = false; } catch { memoryOnly = true; }
  window.dispatchEvent(new Event(changeEvent));
}

export function PropertyActions({ slug, title, coverFavorite = false }: { slug: string; title: string; coverFavorite?: boolean }) {
  const { favorites, ready } = useSelections();
  const [message, setMessage] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  function toggleFavorite() {
    setLimitReached(false);
    const latest = parse(snapshot());
    const items = latest.favorites;
    if (items.includes(slug)) {
      save({ favorites: items.filter((item) => item !== slug) });
      setMessage("İlan favorilerinizden çıkarıldı.");
    } else if (items.length >= 60) {
      setLimitReached(true);
      setMessage("En fazla 60 ilan kaydedebilirsiniz.");
      return;
    } else {
      save({ favorites: [...items, slug] });
      setMessage("İlan favorilerinize eklendi.");
    }
  }

  const favorite = favorites.includes(slug);
  return <div className="property-card-actions">
    {coverFavorite && <Button className="property-cover-favorite" disabled={!ready} aria-label={`Kapaktan favori: ${title}`}
      aria-pressed={favorite} variant="outline" onClick={toggleFavorite}><PropertyIcon name="heart" /></Button>}
    <Button disabled={!ready} aria-label={`Favori: ${title}`} aria-pressed={favorite} variant="outline" onClick={toggleFavorite}>
      <PropertyIcon name="heart" /> Favori
    </Button>
    <span className={limitReached ? "property-selection-warning" : "sr-only"} role="status">{message}</span>
  </div>;
}

export function SelectionsLinks() {
  const { favorites } = useSelections();
  const params = new URLSearchParams({ secim: "favoriler" });
  if (favorites.length) params.set("ilan", favorites.join(","));
  return <div className="home-actions">
    <ButtonLink href={`/gayrimenkul?${params}`} variant="outline"><PropertyIcon name="heart" /> Favorilerim ({favorites.length})</ButtonLink>
  </div>;
}

export function ShareProperty({ title }: { title: string }) {
  const [status, setStatus] = useState("");
  const [showUrl, setShowUrl] = useState(false);
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setStatus("İlan bağlantısı kopyalandı.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShowUrl(true);
      setStatus("Bağlantıyı seçip kopyalayabilirsiniz.");
    }
  }

  return <div>
    <Button variant="outline" onClick={share}>İlanı paylaş</Button>
    <p role="status">{status}</p>
    {showUrl && <input aria-label="İlan bağlantısı" readOnly value={window.location.href} onFocus={(event) => event.target.select()} />}
  </div>;
}

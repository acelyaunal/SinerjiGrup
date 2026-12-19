import "server-only";

import { connection } from "next/server";
import { cache } from "react";
import { z } from "zod";
import { imagekitAsset } from "@/lib/imagekit/delivery";
import { publicDatabase } from "@/lib/supabase/public-client";
import type { Database } from "@/lib/supabase/database.types";
import { commercialCategories, deals, heatingOptions, landCategories, residentialCategories, roomOptions, zoningOptions, type Property, type PropertyImage } from "./model";
import type { PropertyRepository } from "./repository";

const photo = z.object({ path: z.string(), alt: z.string(), caption: z.string().nullish() });
const resultSchema = z.object({
  slug: z.string(), reference: z.string(), title: z.string(), description: z.string(),
  deal: z.enum(deals), status: z.enum(["published", "reserved", "sold", "rented"]),
  district: z.string().min(1), neighborhood: z.string(), price: z.number().positive(),
  grossArea: z.number().positive(), listedAt: z.iso.datetime({ offset: true }), featured: z.boolean(), showDistrictMap: z.boolean(),
  images: z.array(photo), features: z.array(z.string()), floorPlan: photo.optional(),
  video: z.object({ path: z.string(), captions: z.string().nullish() }).optional(),
  consultant: z.object({ name: z.string(), businessPhone: z.string().optional(), businessWhatsApp: z.string().optional() }).optional(),
  netArea: z.number().optional(), buildingAge: z.number().optional(), floor: z.number().optional(),
  heating: z.enum(heatingOptions).optional(), furnished: z.boolean().optional(),
}).and(z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("residential"), category: z.enum(residentialCategories), rooms: z.enum(roomOptions).optional() }),
  z.object({ kind: z.literal("commercial"), category: z.enum(commercialCategories), usage: z.string().optional(), frontage: z.number().optional() }),
  z.object({ kind: z.literal("land"), category: z.enum(landCategories), zoning: z.enum(zoningOptions).optional(), roadAccess: z.boolean().optional() }),
]));

const pageSchema = z.object({
  items: z.array(resultSchema), total: z.number().int().nonnegative(), inventory: z.number().int().nonnegative(),
  pages: z.number().int().positive(), page: z.number().int().positive(),
});

function publicPhoto(image: z.infer<typeof photo>, fallbackAlt: string): PropertyImage | undefined {
  const src = imagekitAsset(image.path);
  return src ? { src, alt: image.alt.trim() || fallbackAlt, caption: image.caption ?? undefined } : undefined;
}

function toProperty({ images, floorPlan, video, ...property }: z.infer<typeof resultSchema>): Property {
  const videoSrc = video && imagekitAsset(video.path);
  return {
    ...property, origin: "verified",
    images: images.flatMap((image, index) => {
      const resolved = publicPhoto(image, `${property.title} · İlan fotoğrafı ${index + 1}`);
      return resolved ? [resolved] : [];
    }),
    floorPlan: floorPlan && publicPhoto(floorPlan, `${property.title} · Kat planı`),
    video: videoSrc ? { src: videoSrc, captions: video?.captions ? imagekitAsset(video.captions) : undefined } : undefined,
  };
}

type SearchParams = Database["public"]["Functions"]["search_public_properties"]["Args"];

async function search(args: SearchParams) {
  // Read on the request path. Builds and static exports must not contact a configured project.
  await connection();
  const database = publicDatabase();
  if (!database) throw new Error("Portföy veritabanı yapılandırılmadı.");
  const { data, error } = await database.rpc("search_public_properties", args);
  if (error) throw new Error("Portföy veritabanına erişilemedi.");
  const result = pageSchema.safeParse(data);
  if (!result.success) throw new Error("Portföy veri biçimi geçersiz.");
  return { ...result.data, items: result.data.items.map(toProperty) };
}

const bySlug = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{1,64}$/.test(slug)) return undefined;
  return (await search({ p_mode: "detail", p_slug: slug, p_limit: 1 })).items[0];
});

export const databaseRepository: PropertyRepository = {
  search: (criteria, collection) => search({ p_filters: criteria, p_collection: collection?.slug, p_page: criteria.sayfa }),
  bySlug,
  async featured(limit) {
    return (await search({ p_mode: "featured", p_limit: limit })).items;
  },
  async related(property, limit) {
    return (await search({ p_mode: "related", p_slug: property.slug, p_limit: limit })).items;
  },
};

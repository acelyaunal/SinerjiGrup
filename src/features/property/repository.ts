import "server-only";

import { supabaseConfig } from "@/lib/supabase/config";
import { databaseRepository } from "./database-repository";
import { type Property } from "./model";
import { filterProperties, type Collection, type Criteria } from "./search";

export type PropertySearchPage = { items: readonly Property[]; total: number; inventory: number; page: number; pages: number };

export interface PropertyRepository {
  search(criteria: Criteria, collection?: Collection): Promise<PropertySearchPage>;
  bySlug(slug: string): Promise<Property | undefined>;
  featured(limit: number): Promise<readonly Property[]>;
  related(property: Property, limit: number): Promise<readonly Property[]>;
}

const pageSize = 6;

async function localProperties() {
  if (process.env.NODE_ENV !== "development") return [];
  const { canPreviewIntake, intakeProperties } = await import("./local-intake");
  return await canPreviewIntake() ? intakeProperties : [];
}

const localRepository: PropertyRepository = {
  async search(criteria, collection) {
    const records = await localProperties();
    const matches = filterProperties(records, criteria, collection);
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    const page = Math.min(criteria.sayfa ?? 1, pages);
    return { items: matches.slice((page - 1) * pageSize, page * pageSize), total: matches.length, inventory: records.length, page, pages };
  },
  async bySlug(slug) {
    return (await localProperties()).find((property) => property.slug === slug);
  },
  async featured(limit) {
    return (await localProperties()).filter(({ featured }) => featured).slice(0, limit);
  },
  async related(property, limit) {
    return (await localProperties()).filter((entry) => entry.slug !== property.slug)
      .sort((a, b) => Number(b.kind === property.kind) - Number(a.kind === property.kind) ||
        Number(b.district === property.district) - Number(a.district === property.district)).slice(0, limit);
  },
};


function backend() {
  return supabaseConfig() ? databaseRepository : localRepository;
}

export const propertyRepository: PropertyRepository = {
  search: (...args) => backend().search(...args),
  bySlug: (...args) => backend().bySlug(...args),
  featured: (...args) => backend().featured(...args),
  related: (...args) => backend().related(...args),
};

// Generated from the local PostgreSQL migration schema.
import type { Json } from "./database.types";

type Table<Row, Insert> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: [] };

export type Tables = {
  appointments: Table<{
    id: string;
    lead_id: string;
    starts_at: string;
    ends_at: string;
    state: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    lead_id: string;
    starts_at: string;
    ends_at: string;
    state?: string;
    created_at?: string;
    updated_at?: string;
  }>;
  article_categories: Table<{
    id: string;
    name: string;
    slug: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    name: string;
    slug: string;
    created_at?: string;
    updated_at?: string;
  }>;
  articles: Table<{
    id: string;
    category_id: string | null;
    district_id: string | null;
    author_id: string | null;
    kind: string;
    slug: string;
    title: string;
    body: string;
    status: "draft" | "pending_verification" | "published" | "archived";
    published_at: string | null;
    created_at: string;
    updated_at: string;
    editorial: Json;
    neighborhood_id: string | null;
    reviewed_at: string | null;
    reviewed_by: string | null;
    review_reference: string | null;
    seo_published_slug: string | null;
  }, {
    id?: string;
    category_id?: string | null;
    district_id?: string | null;
    author_id?: string | null;
    kind: string;
    slug: string;
    title: string;
    body: string;
    status?: "draft" | "pending_verification" | "published" | "archived";
    published_at?: string | null;
    created_at?: string;
    updated_at?: string;
    editorial?: Json;
    neighborhood_id?: string | null;
    reviewed_at?: string | null;
    reviewed_by?: string | null;
    review_reference?: string | null;
    seo_published_slug?: string | null;
  }>;
  audit_logs: Table<{
    id: string;
    actor_id: string | null;
    entity: string;
    entity_id: string;
    operation: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    actor_id?: string | null;
    entity: string;
    entity_id: string;
    operation: string;
    created_at?: string;
    updated_at?: string;
  }>;
  cities: Table<{
    id: string;
    name: string;
    slug: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    name: string;
    slug: string;
    created_at?: string;
    updated_at?: string;
  }>;
  consultants: Table<{
    id: string;
    profile_id: string;
    public_name: string;
    business_phone: string | null;
    business_whatsapp: string | null;
    public_approved: boolean;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    profile_id: string;
    public_name: string;
    business_phone?: string | null;
    business_whatsapp?: string | null;
    public_approved?: boolean;
    created_at?: string;
    updated_at?: string;
  }>;
  crm_followups: Table<{
    id: string;
    customer_id: string;
    due_at: string;
    label: string;
    finished_at: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    customer_id: string;
    due_at: string;
    label: string;
    finished_at?: string | null;
    created_by?: string | null;
    created_at?: string;
    updated_at?: string;
  }>;
  crm_permissions: Table<{
    id: string;
    customer_id: string;
    lead_id: string;
    notice_version: string;
    marketing_opt_in: boolean;
    marketing_withdrawn_at: string | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    customer_id: string;
    lead_id: string;
    notice_version: string;
    marketing_opt_in?: boolean;
    marketing_withdrawn_at?: string | null;
    created_at?: string;
    updated_at?: string;
  }>;
  crm_referrals: Table<{
    id: string;
    label: string;
    evidence: string;
    active: boolean;
    verified_by: string;
    verified_at: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    label: string;
    evidence: string;
    active?: boolean;
    verified_by: string;
    verified_at?: string;
    created_at?: string;
    updated_at?: string;
  }>;
  customer_activities: Table<{
    id: string;
    customer_id: string;
    actor_id: string | null;
    kind: string;
    body: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    customer_id: string;
    actor_id?: string | null;
    kind: string;
    body: string;
    created_at?: string;
    updated_at?: string;
  }>;
  customers: Table<{
    id: string;
    assigned_to: string | null;
    name: string;
    email: string | null;
    phone: string | null;
    created_at: string;
    updated_at: string;
    customer_type: string | null;
    preferred_location: string | null;
    budget_min: number | null;
    budget_max: number | null;
    retention_due: string | null;
    legal_hold: boolean;
  }, {
    id?: string;
    assigned_to?: string | null;
    name: string;
    email?: string | null;
    phone?: string | null;
    created_at?: string;
    updated_at?: string;
    customer_type?: string | null;
    preferred_location?: string | null;
    budget_min?: number | null;
    budget_max?: number | null;
    retention_due?: string | null;
    legal_hold?: boolean;
  }>;
  districts: Table<{
    id: string;
    city_id: string;
    name: string;
    slug: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    city_id: string;
    name: string;
    slug: string;
    created_at?: string;
    updated_at?: string;
  }>;
  insights_coverage: Table<{
    id: string;
    district_id: string;
    neighborhood_id: string | null;
    approved_by: string;
    approval_reference: string;
    active: boolean;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    district_id: string;
    neighborhood_id?: string | null;
    approved_by: string;
    approval_reference: string;
    active?: boolean;
    created_at?: string;
    updated_at?: string;
  }>;
  leads: Table<{
    id: string;
    customer_id: string;
    property_id: string | null;
    kind: "consultation" | "service" | "property_owner" | "viewing" | "property_information";
    message: string | null;
    state: string;
    created_at: string;
    updated_at: string;
    source: string;
    stage: "new" | "contacted" | "needs" | "presented" | "appointment" | "met" | "negotiation" | "completed" | "lost";
    intake_channel: string;
    referral_id: string | null;
    legacy_outcome_unknown: boolean;
  }, {
    id?: string;
    customer_id: string;
    property_id?: string | null;
    kind: "consultation" | "service" | "property_owner" | "viewing" | "property_information";
    message?: string | null;
    state?: string;
    created_at?: string;
    updated_at?: string;
    source?: string;
    stage?: "new" | "contacted" | "needs" | "presented" | "appointment" | "met" | "negotiation" | "completed" | "lost";
    intake_channel?: string;
    referral_id?: string | null;
    legacy_outcome_unknown?: boolean;
  }>;
  media: Table<{
    id: string;
    provider_id: string;
    storage_path: string;
    mime: string;
    byte_size: number;
    public_path: string | null;
    reviewed_at: string | null;
    reviewed_by: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    provider_id: string;
    storage_path: string;
    mime: string;
    byte_size: number;
    public_path?: string | null;
    reviewed_at?: string | null;
    reviewed_by?: string | null;
    created_by?: string | null;
    created_at?: string;
    updated_at?: string;
  }>;
  neighborhoods: Table<{
    id: string;
    district_id: string;
    name: string;
    slug: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    district_id: string;
    name: string;
    slug: string;
    created_at?: string;
    updated_at?: string;
  }>;
  profiles: Table<{
    id: string;
    display_name: string;
    role: "super_admin" | "admin" | "consultant" | "content_editor";
    active: boolean;
    created_at: string;
    updated_at: string;
  }, {
    id: string;
    display_name: string;
    role: "super_admin" | "admin" | "consultant" | "content_editor";
    active?: boolean;
    created_at?: string;
    updated_at?: string;
  }>;
  properties: Table<{
    id: string;
    slug: string;
    reference: string;
    title: string;
    description: string;
    type_id: string;
    kind: "residential" | "commercial" | "land";
    deal: "Satılık" | "Kiralık";
    district_id: string;
    neighborhood_id: string | null;
    consultant_id: string | null;
    status: "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived";
    published_at: string | null;
    approved_at: string | null;
    approved_by: string | null;
    is_demo: boolean;
    featured: boolean;
    show_district_map: boolean;
    price: number;
    gross_area: number;
    net_area: number | null;
    rooms: string | null;
    building_age: number | null;
    floor: number | null;
    heating: string | null;
    furnished: boolean | null;
    zoning: string | null;
    road_access: boolean | null;
    usage: string | null;
    frontage: number | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    slug: string;
    reference: string;
    title: string;
    description: string;
    type_id: string;
    kind: "residential" | "commercial" | "land";
    deal: "Satılık" | "Kiralık";
    district_id: string;
    neighborhood_id?: string | null;
    consultant_id?: string | null;
    status?: "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived";
    published_at?: string | null;
    approved_at?: string | null;
    approved_by?: string | null;
    is_demo?: boolean;
    featured?: boolean;
    show_district_map?: boolean;
    price: number;
    gross_area: number;
    net_area?: number | null;
    rooms?: string | null;
    building_age?: number | null;
    floor?: number | null;
    heating?: string | null;
    furnished?: boolean | null;
    zoning?: string | null;
    road_access?: boolean | null;
    usage?: string | null;
    frontage?: number | null;
    created_at?: string;
    updated_at?: string;
  }>;
  property_authorizations: Table<{
    id: string;
    property_id: string;
    document_id: string;
    document_kind: string | null;
    verified_by: string;
    verified_at: string;
    starts_at: string;
    expires_at: string;
    revoked_at: string | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id: string;
    document_id: string;
    verified_by: string;
    verified_at?: string;
    starts_at: string;
    expires_at: string;
    revoked_at?: string | null;
    created_at?: string;
    updated_at?: string;
  }>;
  property_documents: Table<{
    id: string;
    property_id: string;
    object_key: string;
    kind: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id: string;
    object_key: string;
    kind: string;
    created_at?: string;
    updated_at?: string;
  }>;
  property_features: Table<{
    id: string;
    property_id: string;
    label: string;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id: string;
    label: string;
    created_at?: string;
    updated_at?: string;
  }>;
  property_images: Table<{
    id: string;
    property_id: string;
    media_id: string;
    position: number;
    purpose: string;
    alt: string;
    caption: string | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id: string;
    media_id: string;
    position?: number;
    purpose?: string;
    alt?: string;
    caption?: string | null;
    created_at?: string;
    updated_at?: string;
  }>;
  property_price_history: Table<{
    id: string;
    property_id: string;
    actor_id: string | null;
    previous_price: number;
    next_price: number;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id: string;
    actor_id?: string | null;
    previous_price: number;
    next_price: number;
    created_at?: string;
    updated_at?: string;
  }>;
  property_status_history: Table<{
    id: string;
    property_id: string;
    actor_id: string | null;
    from_status: "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived" | null;
    to_status: "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived";
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id: string;
    actor_id?: string | null;
    from_status?: "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived" | null;
    to_status: "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived";
    created_at?: string;
    updated_at?: string;
  }>;
  property_types: Table<{
    id: string;
    name: string;
    slug: string;
    kind: "residential" | "commercial" | "land";
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    name: string;
    slug: string;
    kind: "residential" | "commercial" | "land";
    created_at?: string;
    updated_at?: string;
  }>;
  redirects: Table<{
    id: string;
    source_path: string;
    destination_path: string;
    enabled: boolean;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    source_path: string;
    destination_path: string;
    enabled?: boolean;
    created_at?: string;
    updated_at?: string;
  }>;
  seo_metadata: Table<{
    id: string;
    property_id: string | null;
    article_id: string | null;
    title: string | null;
    description: string | null;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    property_id?: string | null;
    article_id?: string | null;
    title?: string | null;
    description?: string | null;
    created_at?: string;
    updated_at?: string;
  }>;
  site_settings: Table<{
    id: string;
    key: string;
    value: Json;
    created_at: string;
    updated_at: string;
  }, {
    id?: string;
    key: string;
    value: Json;
    created_at?: string;
    updated_at?: string;
  }>;
};

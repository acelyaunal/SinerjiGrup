import type { Tables } from "./tables.generated";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
export type StaffRole = "super_admin" | "admin" | "consultant" | "content_editor";
export type DatabasePropertyStatus = "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived";

export type CrmStage = "new" | "contacted" | "needs" | "presented" | "appointment" | "met" | "negotiation" | "completed" | "lost";

export type Database = {
  public: {
    Tables: Tables;
    Views: Record<never, never>;
    Functions: {
      team_author_articles: { Args: { p_profile: string }; Returns: Json };
      team_author_path: { Args: { p_kind: string; p_slug: string }; Returns: string | null };
      team_read: { Args: Record<never, never>; Returns: Json };
      team_publish: { Args: { p_id: string; p_expected: string; p_reference: string }; Returns: boolean };
      company_contact_staff: { Args: Record<never, never>; Returns: Json };
      company_contact_public: { Args: Record<never, never>; Returns: Json };
      company_contact_workflow: { Args: { p_action: string; p_id?: string; p_phone?: string; p_email?: string; p_reference?: string }; Returns: boolean };
      seo_catalog_page: { Args: { p_after?: string }; Returns: Json };
      seo_page: { Args: { p_path: string }; Returns: Json };
      seo_redirect: { Args: { p_path: string }; Returns: string | null };
      crm_duplicate_candidates: { Args: { p_id: string }; Returns: Json };
      crm_lead_page: { Args: { p_stage?: CrmStage; p_channel?: string; p_assignee?: string; p_unassigned?: boolean; p_customer?: string; p_limit?: number; p_offset?: number }; Returns: Json };
      crm_withdraw_marketing: { Args: { p_id: string }; Returns: boolean };
      crm_public_notice: { Args: Record<never, never>; Returns: Json };
      crm_submit_public: { Args: { p_payload: string; p_signature: string }; Returns: string | null };
      crm_move_lead: { Args: { p_id: string; p_stage: CrmStage }; Returns: boolean };
      crm_schedule: { Args: { p_lead: string; p_start: string; p_end: string }; Returns: boolean };
      crm_followup: { Args: { p_customer: string; p_label: string; p_due: string }; Returns: boolean };
      crm_finish_followup: { Args: { p_id: string }; Returns: boolean };
      crm_verify_referral: { Args: { p_label: string; p_evidence: string }; Returns: boolean };
      crm_add_lead: { Args: { p_customer: string; p_kind: Database["public"]["Enums"]["lead_kind"]; p_property?: string; p_message?: string; p_referral?: string }; Returns: boolean };
      crm_set_retention: { Args: { p_id: string; p_due: string | null; p_hold: boolean }; Returns: boolean };
      crm_erase_customer: { Args: { p_id: string }; Returns: boolean };
      crm_export_customers: { Args: Record<never, never>; Returns: Json };
      insights_read: { Args: { p_kind?: string; p_slug?: string; p_district?: string; p_neighborhood?: string; p_district_only?: boolean; p_limit?: number; p_offset?: number }; Returns: Json };
      insights_publish: { Args: { p_id: string; p_expected: string; p_reference: string }; Returns: boolean };
      insights_set_coverage: { Args: { p_district: string; p_neighborhood: string | null; p_reference: string; p_active: boolean }; Returns: boolean };
      search_public_properties: {
        Args: { p_filters?: Json; p_collection?: string; p_mode?: string; p_slug?: string; p_page?: number; p_limit?: number };
        Returns: Json;
      };
      create_customer_lead: {
        Args: { p_name: string; p_kind: "consultation" | "service" | "property_owner" | "viewing" | "property_information"; p_email?: string; p_phone?: string; p_message?: string; p_property?: string; p_staff?: string };
        Returns: string;
      };
      consume_admin_login: { Args: { p_bucket: string }; Returns: boolean };
      move_property_image: { Args: { p_id: string; p_direction: number }; Returns: undefined };
      current_staff_role: { Args: Record<never, never>; Returns: StaffRole | null };
      set_staff_access: { Args: { p_user: string; p_name: string; p_role: StaffRole; p_active: boolean }; Returns: undefined };
      transition_property: { Args: { p_id: string; p_next: DatabasePropertyStatus }; Returns: undefined };
      assign_customer: { Args: { p_id: string; p_staff: string | null }; Returns: undefined };
      assign_property: { Args: { p_id: string; p_consultant: string | null }; Returns: undefined };
      publish_article: { Args: { p_id: string; p_publish: boolean }; Returns: undefined };
      can_upload_property_image: { Args: { p_id: string }; Returns: boolean };
      can_upload_property_video: { Args: { p_id: string }; Returns: boolean };
      register_property_video: { Args: { p_id: string; p_provider: string; p_path: string; p_bytes: number; p_alt: string }; Returns: string };
      register_property_image: { Args: { p_id: string; p_provider: string; p_path: string; p_mime: string; p_bytes: number; p_alt: string }; Returns: string };
      approve_property_media: { Args: { p_media: string; p_public_path: string | null }; Returns: undefined };
    };
    Enums: {
      crm_stage: CrmStage;
      staff_role: StaffRole;
      property_status: DatabasePropertyStatus;
      property_kind: "residential" | "commercial" | "land";
      property_deal: "Satılık" | "Kiralık";
      publication_status: "draft" | "pending_verification" | "published" | "archived";
      lead_kind: "consultation" | "service" | "property_owner" | "viewing" | "property_information";
    };
    CompositeTypes: Record<never, never>;
  };
};

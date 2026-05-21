import { supabase } from "./supabase";

export type AgencyLandingData = {
  agency: {
    id: string;
    name: string;
    slug: string;
    country: string | null;
    city: string | null;
    default_language: string;
    status: string;
  };
  branding: {
    display_name: string | null;
    logo_url: string | null;
    dark_logo_url: string | null;
    light_logo_url: string | null;
    primary_color: string | null;
    secondary_color: string | null;
    accent_color: string | null;
  } | null;
  contacts: {
    whatsapp: string | null;
    telegram: string | null;
    phone: string | null;
    email: string | null;
    website: string | null;
    address: string | null;
    google_maps_url: string | null;
  } | null;
  landingPage: {
    is_published: boolean;
    noindex: boolean;
    primary_language: string;
    hero_title: string | null;
    hero_subtitle: string | null;
    short_description: string | null;
    section_1_title: string | null;
    section_1_body: string | null;
    section_2_title: string | null;
    section_2_body: string | null;
    section_3_title: string | null;
    section_3_body: string | null;
    seo_title: string | null;
    seo_description: string | null;
    og_image_url: string | null;
    show_download_buttons: boolean;
    show_contact_buttons: boolean;
    show_powered_by_iumrah: boolean;
  } | null;
  domain: {
    domain: string;
    domain_type: string;
    is_primary: boolean;
    is_verified: boolean;
    is_active: boolean;
  } | null;
  subscription: {
    plan_name: string;
    status: string;
    starts_at: string | null;
    ends_at: string | null;
  } | null;
};

type AgencyRow = AgencyLandingData["agency"];

function normalizeDomain(domain: string) {
  return domain
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split(":")[0]
    .toLowerCase()
    .trim();
}

async function getAgencyLandingFromAgency(
  agency: AgencyRow
): Promise<AgencyLandingData> {
  const [
    brandingResult,
    contactsResult,
    landingPageResult,
    domainResult,
    subscriptionResult,
  ] = await Promise.all([
    supabase
      .from("agency_branding")
      .select(
        "display_name, logo_url, dark_logo_url, light_logo_url, primary_color, secondary_color, accent_color"
      )
      .eq("agency_id", agency.id)
      .maybeSingle(),

    supabase
      .from("agency_contacts")
      .select(
        "whatsapp, telegram, phone, email, website, address, google_maps_url"
      )
      .eq("agency_id", agency.id)
      .maybeSingle(),

    supabase
      .from("agency_landing_pages")
      .select(
        "is_published, noindex, primary_language, hero_title, hero_subtitle, short_description, section_1_title, section_1_body, section_2_title, section_2_body, section_3_title, section_3_body, seo_title, seo_description, og_image_url, show_download_buttons, show_contact_buttons, show_powered_by_iumrah"
      )
      .eq("agency_id", agency.id)
      .maybeSingle(),

    supabase
      .from("agency_domains")
      .select("domain, domain_type, is_primary, is_verified, is_active")
      .eq("agency_id", agency.id)
      .eq("is_primary", true)
      .maybeSingle(),

    supabase
      .from("agency_subscriptions")
      .select("plan_name, status, starts_at, ends_at")
      .eq("agency_id", agency.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (brandingResult.error) {
    console.error("Failed to load agency branding:", brandingResult.error.message);
  }

  if (contactsResult.error) {
    console.error("Failed to load agency contacts:", contactsResult.error.message);
  }

  if (landingPageResult.error) {
    console.error(
      "Failed to load agency landing page:",
      landingPageResult.error.message
    );
  }

  if (domainResult.error) {
    console.error("Failed to load agency domain:", domainResult.error.message);
  }

  if (subscriptionResult.error) {
    console.error(
      "Failed to load agency subscription:",
      subscriptionResult.error.message
    );
  }

  return {
    agency,
    branding: brandingResult.data,
    contacts: contactsResult.data,
    landingPage: landingPageResult.data,
    domain: domainResult.data,
    subscription: subscriptionResult.data,
  };
}

export async function getAgencyLandingBySlug(
  slug: string
): Promise<AgencyLandingData | null> {
  const { data: agency, error } = await supabase
    .from("agencies")
    .select("id, name, slug, country, city, default_language, status")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Failed to load agency by slug:", error.message);
    return null;
  }

  if (!agency) {
    return null;
  }

  return getAgencyLandingFromAgency(agency);
}

export async function getAgencyLandingByDomain(
  domain: string
): Promise<AgencyLandingData | null> {
  const normalizedDomain = normalizeDomain(domain);

  const { data: domainRow, error: domainError } = await supabase
    .from("agency_domains")
    .select("agency_id, domain, is_active")
    .eq("domain", normalizedDomain)
    .eq("is_active", true)
    .maybeSingle();

  if (domainError) {
    console.error("Failed to load agency domain:", domainError.message);
    return null;
  }

  if (!domainRow) {
    return null;
  }

  const { data: agency, error: agencyError } = await supabase
    .from("agencies")
    .select("id, name, slug, country, city, default_language, status")
    .eq("id", domainRow.agency_id)
    .maybeSingle();

  if (agencyError) {
    console.error("Failed to load agency by domain:", agencyError.message);
    return null;
  }

  if (!agency) {
    return null;
  }

  return getAgencyLandingFromAgency(agency);
}
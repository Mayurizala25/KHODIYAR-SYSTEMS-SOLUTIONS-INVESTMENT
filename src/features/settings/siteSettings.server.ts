import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DEFAULT_SITE_SETTINGS,
  mapStoreSettingsRow,
  type SiteSettings,
} from "./siteSettings";

async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SITE_SETTINGS;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return mapStoreSettingsRow(data);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

// Deduplicate settings reads within a request; the next request always rechecks Supabase.
export const getSiteSettings = cache(fetchSiteSettings);

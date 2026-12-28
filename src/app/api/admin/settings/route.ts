import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  DEFAULT_SITE_SETTINGS,
  mapStoreSettingsRow,
  type HomepageContent,
} from "@/features/settings/siteSettings";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/supabase/database.types";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("store_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    return NextResponse.json({
      settings: data ?? null,
      siteSettings: mapStoreSettingsRow(data),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      gst_rate_percent?: number;
      is_price_inclusive?: boolean;
      business_name?: string;
      business_tagline?: string;
      business_description?: string;
      primary_phones?: string[];
      support_phones?: string[];
      whatsapp_number?: string;
      email?: string;
      address?: string;
      facebook_url?: string;
      instagram_url?: string;
      business_hours?: string;
      investment_contact_person?: string;
      investment_whatsapp_display?: string;
      investment_whatsapp_url?: string;
      angel_one_url?: string;
      homepage_content?: Partial<HomepageContent>;
    };

    const updates: Database["public"]["Tables"]["store_settings"]["Insert"] = {
      id: "default",
    };

    if (body.gst_rate_percent !== undefined) {
      const rate = Number(body.gst_rate_percent);
      if (Number.isNaN(rate) || rate < 0 || rate > 28) {
        return NextResponse.json(
          { error: "GST rate must be between 0% and 28%." },
          { status: 400 }
        );
      }
      updates.gst_rate_percent = rate;
    }

    if (body.is_price_inclusive !== undefined) {
      updates.is_price_inclusive = Boolean(body.is_price_inclusive);
    }
    if (body.business_name !== undefined) {
      const name = body.business_name.trim();
      if (!name) {
        return NextResponse.json(
          { error: "Business name cannot be empty." },
          { status: 400 }
        );
      }
      updates.business_name = name;
    }
    if (body.business_tagline !== undefined) {
      updates.business_tagline = body.business_tagline.trim();
    }
    if (body.business_description !== undefined) {
      updates.business_description = body.business_description.trim();
    }
    if (Array.isArray(body.primary_phones)) {
      const list = body.primary_phones.map((p) => p.trim()).filter(Boolean);
      updates.primary_phones = list as unknown as Json;
    }
    if (Array.isArray(body.support_phones)) {
      const list = body.support_phones.map((p) => p.trim()).filter(Boolean);
      updates.support_phones = list as unknown as Json;
    }
    if (body.whatsapp_number !== undefined) {
      const wa = body.whatsapp_number.trim();
      if (wa && wa.replace(/\D/g, "").length < 10) {
        return NextResponse.json(
          { error: "WhatsApp number must include at least 10 digits (e.g. 919824472049)." },
          { status: 400 }
        );
      }
      updates.whatsapp_number = wa;
    }
    if (body.email !== undefined) {
      const email = body.email.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { error: "Please enter a valid email address." },
          { status: 400 }
        );
      }
      updates.email = email;
    }
    if (body.address !== undefined) {
      updates.address = body.address.trim();
    }
    const validateOptionalUrl = (raw: string, label: string) => {
      const value = raw.trim();
      if (value && !/^https?:\/\//i.test(value)) {
        return { error: `${label} must start with http:// or https:// (or leave blank).` };
      }
      return { value };
    };
    if (body.facebook_url !== undefined) {
      const res = validateOptionalUrl(body.facebook_url, "Facebook URL");
      if ("error" in res) return NextResponse.json({ error: res.error }, { status: 400 });
      updates.facebook_url = res.value;
    }
    if (body.instagram_url !== undefined) {
      const res = validateOptionalUrl(body.instagram_url, "Instagram URL");
      if ("error" in res) return NextResponse.json({ error: res.error }, { status: 400 });
      updates.instagram_url = res.value;
    }
    if (body.business_hours !== undefined) {
      updates.business_hours = body.business_hours.trim();
    }
    if (body.investment_contact_person !== undefined) {
      updates.investment_contact_person = body.investment_contact_person.trim();
    }
    if (body.investment_whatsapp_display !== undefined) {
      updates.investment_whatsapp_display = body.investment_whatsapp_display.trim();
    }
    if (body.investment_whatsapp_url !== undefined) {
      const res = validateOptionalUrl(body.investment_whatsapp_url, "Investment WhatsApp URL");
      if ("error" in res) return NextResponse.json({ error: res.error }, { status: 400 });
      updates.investment_whatsapp_url = res.value;
    }
    if (body.angel_one_url !== undefined) {
      const res = validateOptionalUrl(body.angel_one_url, "Angel One URL");
      if ("error" in res) return NextResponse.json({ error: res.error }, { status: 400 });
      updates.angel_one_url = res.value;
    }

    const admin = createSupabaseAdminClient();

    if (body.homepage_content && typeof body.homepage_content === "object") {
      const { data: existing } = await admin
        .from("store_settings")
        .select("homepage_content")
        .eq("id", "default")
        .maybeSingle();

      const existingMap =
        existing?.homepage_content &&
        typeof existing.homepage_content === "object" &&
        !Array.isArray(existing.homepage_content)
          ? (existing.homepage_content as Record<string, unknown>)
          : {};

      const imageKeys = [
        "logoImage",
        "angelOneLogoImage",
        "investmentBannerImage",
        "heroImage",
        "componentsImage",
        "servicesImage",
        "servicesTechImage",
        "aboutImage",
      ] as const;
      for (const imgKey of imageKeys) {
        const rawVal = body.homepage_content[imgKey];
        if (typeof rawVal !== "string" || !rawVal.trim()) continue;
        const val = rawVal.trim();
        if (val === existingMap[imgKey]) continue;
        const isLocalPath = val.startsWith("/") && !val.startsWith("//");
        let isAllowedRemote = false;
        if (!isLocalPath) {
          try {
            const parsedUrl = new URL(val);
            isAllowedRemote =
              parsedUrl.protocol === "https:" &&
              parsedUrl.hostname.endsWith(".supabase.co") &&
              parsedUrl.pathname.startsWith("/storage/v1/object/public/");
          } catch {
            isAllowedRemote = false;
          }
        }
        if (!isLocalPath && !isAllowedRemote) {
          return NextResponse.json(
            {
              error: `Invalid image URL for "${imgKey}". Please upload the image using the Change Image button or enter a valid Supabase Storage URL.`,
            },
            { status: 400 }
          );
        }
      }

      const merged = {
        ...DEFAULT_SITE_SETTINGS.homepageContent,
        ...existingMap,
        ...body.homepage_content,
      };
      updates.homepage_content = merged as unknown as Json;
    }

    const { data, error } = await admin
      .from("store_settings")
      .upsert(updates, { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/", "layout");

    return NextResponse.json({
      settings: data,
      siteSettings: mapStoreSettingsRow(data),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update settings." },
      { status: 500 }
    );
  }
}

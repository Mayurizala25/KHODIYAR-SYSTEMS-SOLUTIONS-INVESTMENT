"use client";

import { useState, type ChangeEvent, type Dispatch, type FormEvent, type SetStateAction } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ImageIcon,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  parseOfferAnnouncements,
  type OfferAnnouncement,
  type SiteSettings,
} from "@/features/settings/siteSettings";

interface AdminSettingsTabProps {
  mode: "images" | "business";
  settings: SiteSettings;
  setSettings: Dispatch<SetStateAction<SiteSettings>>;
  busy: boolean;
  hasUnsavedChanges?: boolean;
  onDiscardChanges?: () => void;
  uploadingAssetKey: string | null;
  onSaveSettings: (e: FormEvent<HTMLFormElement>) => void;
  onSiteImageUpload: (
    key: keyof SiteSettings["homepageContent"],
    e: ChangeEvent<HTMLInputElement>,
    folder?: "site" | "documents"
  ) => void;
}

export default function AdminSettingsTab({
  mode,
  settings,
  setSettings,
  busy,
  hasUnsavedChanges = false,
  onDiscardChanges,
  uploadingAssetKey,
  onSaveSettings,
  onSiteImageUpload,
}: AdminSettingsTabProps) {
  const [imageQuery, setImageQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const hc = settings.homepageContent;
  const inputClass =
    "mt-1.5 h-10 w-full rounded-lg border border-[#E4DDD2] bg-[#FCFBF9] px-3 text-xs text-admin-navy focus:border-admin-gold focus:bg-white focus:outline-none";

  const updateHc = (key: keyof SiteSettings["homepageContent"], value: string) => {
    setSettings((prev) => ({
      ...prev,
      homepageContent: { ...prev.homepageContent, [key]: value },
    }));
  };

  const offers: OfferAnnouncement[] = parseOfferAnnouncements(
    hc.offersAnnouncementsJson
  );
  const saveOffers = (next: OfferAnnouncement[]) => {
    updateHc("offersAnnouncementsJson", JSON.stringify(next));
  };

  const imageFields: Array<{
    key: keyof SiteSettings["homepageContent"];
    label: string;
    helper: string;
    section: "Brand" | "Homepage" | "Website";
    defaultSrc: string;
  }> = [
    { key: "logoImage", label: "Website Logo", helper: "Header, footer and navigation", section: "Brand", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.logoImage },
    { key: "heroImage", label: "Main Homepage Banner", helper: "Primary hero slider image", section: "Homepage", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.heroImage },
    { key: "componentsImage", label: "Components Banner", helper: "Hardware & components slider", section: "Homepage", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.componentsImage },
    { key: "servicesImage", label: "Services Banner", helper: "Services slider image", section: "Homepage", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.servicesImage },
    { key: "servicesTechImage", label: "Technician Image", helper: "Homepage services section", section: "Website", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.servicesTechImage },
    { key: "aboutImage", label: "About Us Image", helper: "About page feature image", section: "Website", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.aboutImage },
    { key: "angelOneLogoImage", label: "Angel One Logo", helper: "Investment & Demat section", section: "Brand", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.angelOneLogoImage },
    { key: "investmentBannerImage", label: "Investment Banner Photo", helper: "Shown above both logos in Angel One section", section: "Homepage", defaultSrc: DEFAULT_HOMEPAGE_CONTENT.investmentBannerImage },
  ];

  const filteredImageFields = (() => {
    const query = imageQuery.trim().toLowerCase();
    if (!query) return imageFields;
    return imageFields.filter((field) =>
      `${field.label} ${field.helper} ${field.section}`.toLowerCase().includes(query)
    );
  })();

  const copyImageUrl = async (key: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1200);
    } catch {
      // Clipboard permissions are optional; the URL field remains editable.
    }
  };

  return (
    <form onSubmit={onSaveSettings} className="space-y-5 print:hidden">
      <div className="rounded-2xl border border-[#E8E2D8] bg-gradient-to-r from-[#FAF4E8] to-[#EFE5CE] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-admin-navy text-admin-gold">
              {mode === "images" ? <ImageIcon className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-admin-navy">
                {mode === "images" ? "Website Images" : "Business Settings"}
              </h2>
              <p className="text-[11px] text-admin-navy/60">
                {mode === "images"
                  ? "Upload and update the images used across the live website."
                  : "Manage brand, contact, payment, tax and delivery details."}
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || !hasUnsavedChanges}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-admin-gold to-[#B68A39] px-4 text-xs font-bold text-admin-navy shadow-sm transition-opacity disabled:opacity-45"
          >
            <Save className="h-3.5 w-3.5" />
            {busy ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {mode === "images" ? (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-2xl border border-[#E8E2D8] bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-navy/40" />
              <input
                type="search"
                value={imageQuery}
                onChange={(e) => setImageQuery(e.target.value)}
                placeholder="Search website images..."
                className="h-10 w-full rounded-lg border border-[#E4DDD2] bg-[#FCFBF9] pl-9 pr-3 text-xs text-admin-navy focus:border-admin-gold focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-admin-cream/70 px-3 py-2 text-[11px] text-admin-navy/65 sm:justify-start">
              <span><strong className="text-admin-navy">{filteredImageFields.length}</strong> of {imageFields.length} images</span>
              {hasUnsavedChanges && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Unsaved
                </span>
              )}
            </div>
          </div>

          {filteredImageFields.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CCB5] bg-admin-cream/40 px-5 py-14 text-center">
              <ImageIcon className="mx-auto h-8 w-8 text-admin-navy/25" />
              <p className="mt-2 text-sm font-bold text-admin-navy">No matching images</p>
              <button type="button" onClick={() => setImageQuery("")} className="mt-2 text-xs font-bold text-admin-gold-dark underline">
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredImageFields.map((field) => {
                const rawValue = hc[field.key];
                const value = typeof rawValue === "string" ? rawValue : "";
                const isUploading = uploadingAssetKey === field.key;
                return (
                  <article key={field.key} className="group overflow-hidden rounded-2xl border border-[#E8E2D8] bg-white shadow-[0_8px_24px_rgba(32,35,42,0.05)] transition-all hover:-translate-y-0.5 hover:border-admin-gold/70 hover:shadow-md">
                    <div className="flex items-center justify-between border-b border-[#E8E2D8] px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-admin-navy">{field.label}</p>
                        <p className="mt-0.5 truncate text-[10px] text-admin-navy/55">{field.helper}</p>
                      </div>
                      <span className="ml-2 shrink-0 rounded-full bg-admin-cream px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-admin-navy/60">
                        {field.section}
                      </span>
                    </div>

                    <div className="relative aspect-[16/10] overflow-hidden bg-[linear-gradient(45deg,#F6F3EC_25%,transparent_25%),linear-gradient(-45deg,#F6F3EC_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#F6F3EC_75%),linear-gradient(-45deg,transparent_75%,#F6F3EC_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px]">
                      <SafeImage
                        src={value || "/images/placeholder.svg"}
                        alt={field.label}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-contain p-3"
                      />
                      {isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-admin-navy/65 text-xs font-bold text-white backdrop-blur-sm">
                          <Upload className="mr-2 h-4 w-4 animate-pulse text-admin-gold" />
                          Uploading image...
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5 p-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => updateHc(field.key, e.target.value)}
                          placeholder="Paste a Supabase image URL"
                          className="h-9 min-w-0 flex-1 rounded-lg border border-[#E4DDD2] bg-[#FCFBF9] px-3 text-[11px] text-admin-navy focus:border-admin-gold focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => copyImageUrl(field.key, value)}
                          disabled={!value}
                          title="Copy image URL"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4DDD2] bg-white text-admin-navy/65 hover:border-admin-gold disabled:opacity-40"
                        >
                          {copiedKey === field.key ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </div>

                      <div className="grid grid-cols-[1fr_auto] gap-2">
                        <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-admin-navy px-3 text-xs font-bold text-white transition-colors hover:bg-admin-navy-light">
                          <Upload className="h-3.5 w-3.5 text-admin-gold" />
                          {isUploading ? "Uploading..." : "Upload New"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                            onChange={(e) => onSiteImageUpload(field.key, e, "site")}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => updateHc(field.key, field.defaultSrc)}
                          disabled={value === field.defaultSrc}
                          title="Restore default image"
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E4DDD2] bg-white px-3 text-[11px] font-bold text-admin-navy/70 hover:border-admin-gold disabled:opacity-40"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span className="hidden 2xl:inline">Reset</span>
                        </button>
                      </div>

                      {value && /^https?:\/\//i.test(value) && (
                        <a
                          href={value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-admin-navy/55 hover:text-admin-gold-dark"
                        >
                          Open image
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {([
            ["Business Name", "businessName"],
            ["Tagline", "businessTagline"],
            ["Primary Calling Phones", "primaryPhones"],
            ["Support Phones", "supportPhones"],
            ["Main WhatsApp Number", "whatsappNumber"],
            ["Email Address", "email"],
            ["Facebook Page URL", "facebookUrl"],
            ["Instagram Page URL", "instagramUrl"],
            ["Investment Contact Person", "investmentContactPerson"],
            ["Investment WhatsApp Display", "investmentWhatsappDisplay"],
            ["Investment WhatsApp Link", "investmentWhatsappUrl"],
            ["Angel One Referral Link", "angelOneUrl"],
            ["Business Hours", "businessHours"],
          ] as const).map(([label, key]) => (
            <label key={key} className="block">
              <span className="text-xs font-semibold text-admin-navy">{label}</span>
              <input
                type="text"
                value={Array.isArray(settings[key]) ? settings[key].join(", ") : settings[key]}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    [key]:
                      key === "primaryPhones" || key === "supportPhones"
                        ? e.target.value.split(",").map((value) => value.trim())
                        : e.target.value,
                  }))
                }
                className={inputClass}
              />
            </label>
          ))}

          <label className="block md:col-span-2">
            <span className="text-xs font-semibold text-admin-navy">Short Business Description</span>
            <textarea
              rows={2}
              value={settings.businessDescription}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, businessDescription: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-[#E4DDD2] bg-[#FCFBF9] p-3 text-xs text-admin-navy focus:border-admin-gold focus:outline-none"
            />
          </label>

          <label className="block md:col-span-2">
            <span className="text-xs font-semibold text-admin-navy">Shop Address</span>
            <textarea
              rows={2}
              value={settings.address}
              onChange={(e) => setSettings((prev) => ({ ...prev, address: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#E4DDD2] bg-[#FCFBF9] p-3 text-xs text-admin-navy focus:border-admin-gold focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-admin-navy">GST Rate (%)</span>
            <input
              type="number"
              min="0"
              max="28"
              step="0.5"
              value={settings.gstRatePercent}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, gstRatePercent: Number(e.target.value) }))
              }
              className={inputClass}
            />
          </label>

          <label className="flex h-[68px] items-center gap-3 rounded-lg border border-[#E8E2D8] px-3">
            <input
              type="checkbox"
              checked={settings.isPriceInclusive}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, isPriceInclusive: e.target.checked }))
              }
              className="accent-admin-navy"
            />
            <span>
              <span className="block text-xs font-bold text-admin-navy">Product prices include GST</span>
              <span className="text-[10px] text-admin-navy/55">No extra GST at checkout</span>
            </span>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-admin-navy">Delivery Charges Label</span>
            <input
              type="text"
              value={hc.deliveryChargeLabel}
              onChange={(e) => updateHc("deliveryChargeLabel", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-admin-navy">COD &amp; Payment Note</span>
            <input
              type="text"
              value={hc.paymentPolicyNote}
              onChange={(e) => updateHc("paymentPolicyNote", e.target.value)}
              className={inputClass}
            />
          </label>

          {/* Static Offers & Updates Bar Manager */}
          <div className="mt-2 space-y-3 rounded-2xl border border-[#E8E2D8] bg-admin-cream/50 p-4 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E2D8] pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-admin-navy text-admin-gold">
                  <Megaphone className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-xs font-extrabold text-admin-navy">
                    Offers &amp; Updates Bar (English / ગુજરાતી)
                  </h3>
                  <p className="text-[11px] text-admin-navy/60">
                    Static bar below the Announcement Bar. Active items show live on the website (
                    {offers.filter((o) => o.active && o.text.trim()).length} active).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  saveOffers([
                    ...offers,
                    { id: `offer-${Date.now()}`, text: "", active: true },
                  ])
                }
                className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-admin-navy px-3 text-xs font-bold text-white transition-colors hover:bg-admin-navy-light cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-admin-gold" />
                Add Offer
              </button>
            </div>

            {offers.length === 0 ? (
              <p className="py-3 text-center text-xs text-admin-navy/55">
                No offers added. Click <strong>Add Offer</strong> to display a static offer bar on your website.
              </p>
            ) : (
              <div className="space-y-2.5">
                {offers.map((offer, idx) => (
                  <div
                    key={offer.id}
                    className="grid gap-2 rounded-xl border border-[#E8E2D8] bg-white p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center"
                  >
                    <input
                      type="text"
                      value={offer.text}
                      onChange={(e) =>
                        saveOffers(
                          offers.map((item, i) =>
                            i === idx ? { ...item, text: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Write offer in English or ગુજરાતી..."
                      className="h-9 w-full rounded-lg border border-[#E4DDD2] bg-[#FCFBF9] px-3 text-xs text-admin-navy focus:border-admin-gold focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        saveOffers(
                          offers.map((item, i) =>
                            i === idx ? { ...item, active: !item.active } : item
                          )
                        )
                      }
                      className={
                        offer.active
                          ? "h-9 shrink-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          : "h-9 shrink-0 rounded-lg border border-[#E4DDD2] bg-white px-3 text-[11px] font-bold text-admin-navy/60 hover:border-admin-gold cursor-pointer"
                      }
                    >
                      {offer.active ? "Active" : "Inactive"}
                    </button>
                    <button
                      type="button"
                      onClick={() => saveOffers(offers.filter((_, i) => i !== idx))}
                      title="Delete offer"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4DDD2] bg-white text-brand-red hover:bg-brand-red/5 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[11px] font-medium text-emerald-800">
        <span className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          Saved changes update the live website.
        </span>
        {onDiscardChanges && hasUnsavedChanges && (
          <button type="button" onClick={onDiscardChanges} className="font-bold underline">
            Discard
          </button>
        )}
      </div>
    </form>
  );
}

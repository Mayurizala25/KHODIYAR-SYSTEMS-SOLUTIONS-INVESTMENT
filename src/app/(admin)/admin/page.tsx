import {
  AdminDashboardClient,
  type AdminCategoryRow,
  type AdminOrderRow,
  type AdminProductRow,
  type AdminTab,
} from "@/components/admin/AdminDashboardClient";
import {
  DEFAULT_SITE_SETTINGS,
  mapStoreSettingsRow,
  type SiteSettings,
} from "@/features/settings/siteSettings";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

interface AdminPageProps {
  searchParams: Promise<{ tab?: string }>;
}

const VALID_TABS = new Set<AdminTab>([
  "overview",
  "products",
  "categories",
  "inventory",
  "orders",
  "images",
  "business",
]);

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  if (params.tab === "settings") {
    redirect("/admin?tab=business");
  }
  if (params.tab === "pages") {
    redirect("/admin?tab=images");
  }
  const normalizedTab =
    params.tab === "settings"
      ? "business"
      : params.tab === "pages"
        ? "images"
        : params.tab;
  const initialTab: AdminTab =
    normalizedTab && VALID_TABS.has(normalizedTab as AdminTab)
      ? (normalizedTab as AdminTab)
      : "overview";

  let categories: AdminCategoryRow[] = [];
  let products: AdminProductRow[] = [];
  let orders: AdminOrderRow[] = [];
  let totalOrdersCount = 0;
  let settings: SiteSettings = DEFAULT_SITE_SETTINGS;

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = createSupabaseAdminClient();
      const needsCatalog = ["overview", "products", "categories", "inventory"].includes(initialTab);
      const needsOrders = ["overview", "orders"].includes(initialTab);
      const needsSettings = ["overview", "images", "business"].includes(initialTab);
      const [catRes, prodRes, ordRes, setRes] = await Promise.all([
        needsCatalog
          ? admin.from("categories").select("*").order("sort_order", { ascending: true })
          : Promise.resolve({ data: null }),
        needsCatalog ? admin
          .from("products")
          .select(
            "*, categories(id, name, slug), inventory(id, stock_quantity, low_stock_threshold, stock_status)"
          )
          .order("created_at", { ascending: false }) : Promise.resolve({ data: null }),
        needsOrders ? admin
          .from("orders")
          .select("*, order_items(id, product_name, product_sku, quantity, line_total)", {
            count: "exact",
          })
          .order("created_at", { ascending: false })
          .range(0, 14) : Promise.resolve({ data: null, count: null }),
        needsSettings ? admin
          .from("store_settings")
          .select("*")
          .eq("id", "default")
          .maybeSingle() : Promise.resolve({ data: null }),
      ]);

      categories = (catRes.data ?? []) as AdminCategoryRow[];
      products = (prodRes.data ?? []) as unknown as AdminProductRow[];
      orders = (ordRes.data ?? []) as unknown as AdminOrderRow[];
      totalOrdersCount = ordRes.count ?? orders.length;
      if (setRes.data) {
        settings = mapStoreSettingsRow(setRes.data);
      }
    } catch {
      // Render empty state cleanly if migrations are pending
    }
  }

  return (
    <AdminDashboardClient
      key={initialTab}
      initialTab={initialTab}
      initialCategories={categories}
      initialProducts={products}
      initialOrders={orders}
      initialOrdersCount={totalOrdersCount}
      initialSettings={settings}
    />
  );
}

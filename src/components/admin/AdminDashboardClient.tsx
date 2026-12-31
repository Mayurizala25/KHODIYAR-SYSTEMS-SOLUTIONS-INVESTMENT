"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  FolderKanban,
  Home,
  IndianRupee,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatINR } from "@/lib/utils";
import type { OrderStatus, StockStatus } from "@/lib/supabase/database.types";
import type { SiteSettings } from "@/features/settings/siteSettings";
import { parseInventoryValue } from "@/features/hardware/inventoryValidation";

const AdminSettingsTab = dynamic(() => import("./AdminSettingsTab"), {
  loading: () => (
    <div className="rounded-xl border border-[#E8E2D8] bg-white p-6 text-xs text-admin-navy/60 shadow-xs">
      Loading editor...
    </div>
  ),
});

export type AdminTab =
  | "overview"
  | "products"
  | "categories"
  | "inventory"
  | "orders"
  | "images"
  | "business";

export interface AdminCategoryRow {
  id: string;
  name: string;
  slug: string;
  image: string;
  is_active: boolean;
  sort_order: number;
}

export interface AdminProductSpec {
  label: string;
  value: string;
}

export interface AdminProductRow {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category_id: string | null;
  brand: string;
  price: number;
  mrp: number;
  discount_percent: number;
  image: string;
  short_specs: string | null;
  description: string;
  warranty: string;
  specifications?: AdminProductSpec[] | null;
  is_featured: boolean;
  is_active: boolean;
  categories?: { id: string; name: string; slug: string } | null;
  inventory?: {
    id: string;
    stock_quantity: number;
    low_stock_threshold: number;
    stock_status: StockStatus;
  } | null;
}

export interface AdminOrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_mobile: string;
  customer_email: string;
  delivery_address: string;
  payment_method: string;
  utr_reference: string | null;
  base_amount: number;
  gst_rate_percent: number;
  gst_amount: number;
  final_payable_amount: number;
  status: OrderStatus;
  created_at: string;
  order_items?: Array<{
    id: string;
    product_name: string;
    product_sku: string;
    quantity: number;
    line_total: number;
  }>;
}

interface AdminDashboardClientProps {
  initialTab?: AdminTab;
  initialCategories: AdminCategoryRow[];
  initialProducts: AdminProductRow[];
  initialOrders: AdminOrderRow[];
  initialOrdersCount: number;
  initialSettings: SiteSettings;
}

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: "confirmed_cod", label: "Confirmed (COD)" },
  { value: "payment_verification_pending", label: "Payment Verification Pending" },
  { value: "paid_upi_qr", label: "Paid (UPI QR)" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const EMPTY_PRODUCT_FORM = {
  id: "",
  name: "",
  sku: "",
  slug: "",
  category_id: "",
  brand: "",
  price: "",
  mrp: "",
  discount_percent: "",
  image: "/images/products/processor.jpg",
  short_specs: "",
  description: "",
  warranty: "3 Years Brand Warranty",
  specifications: [] as AdminProductSpec[],
  stock_quantity: "10",
  low_stock_threshold: "5",
  is_featured: false,
  is_active: true,
};

export function AdminDashboardClient({
  initialTab = "overview",
  initialCategories,
  initialProducts,
  initialOrders,
  initialOrdersCount,
  initialSettings,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const navigateToTab = (tab: AdminTab) => {
    setActiveTab(tab);
    router.push(tab === "overview" ? "/admin" : `/admin?tab=${tab}`);
  };
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState(initialOrders);
  const [ordersCount, setOrdersCount] = useState(initialOrdersCount);
  const [orderQuery, setOrderQuery] = useState("");
  const [orderPaymentFilter, setOrderPaymentFilter] = useState("all");
  const [orderPage, setOrderPage] = useState(1);
  const [ordersRefreshKey, setOrdersRefreshKey] = useState(0);
  const [updatingOrderIds, setUpdatingOrderIds] = useState<Set<string>>(
    () => new Set()
  );
  const [settings, setSettings] = useState(initialSettings);
  const [savedSettingsSnapshot, setSavedSettingsSnapshot] = useState(() =>
    JSON.stringify(initialSettings)
  );
  const [lastSavedSettings, setLastSavedSettings] = useState(initialSettings);
  const hasUnsavedSettings = useMemo(
    () => JSON.stringify(settings) !== savedSettingsSnapshot,
    [settings, savedSettingsSnapshot]
  );

  const handleDiscardSettings = () => {
    setSettings(lastSavedSettings);
    setNotice(null);
  };

  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Product form & filters
  const [productQuery, setProductQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState({
    ...EMPTY_PRODUCT_FORM,
    category_id: initialCategories[0]?.id ?? "",
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingAssetKey, setUploadingAssetKey] = useState<string | null>(null);

  // Category quick-add & edit
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<{
    id: string;
    name: string;
    slug: string;
    image: string;
    sort_order: string;
    is_active: boolean;
  } | null>(null);

  // Inventory inline edits & filters
  const [stockEdits, setStockEdits] = useState<
    Record<string, { qty: string; threshold: string }>
  >({});
  const [inventoryQuery, setInventoryQuery] = useState("");
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<
    "all" | StockStatus | "alerts"
  >("all");
  // Orders filter
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  useEffect(() => {
    if (activeTab !== "orders") return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: orderQuery, status: orderStatusFilter, payment: orderPaymentFilter, page: String(orderPage), limit: "15" });
        const response = await fetch(`/api/admin/orders?${params}`, { signal: controller.signal });
        const data = await response.json() as { orders?: AdminOrderRow[]; totalCount?: number };
        if (response.ok) {
          const totalCount = data.totalCount ?? 0;
          const lastPage = Math.max(1, Math.ceil(totalCount / 15));
          if (orderPage > lastPage) setOrderPage(lastPage);
          else {
            setOrders(data.orders ?? []);
            setOrdersCount(totalCount);
          }
        }
      } catch { /* Ignore aborted searches; the next filter change will retry. */ }
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [activeTab, orderQuery, orderStatusFilter, orderPaymentFilter, orderPage, ordersRefreshKey]);

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const totalSales = validOrders.reduce(
      (sum, o) => sum + Number(o.final_payable_amount || 0),
      0
    );
    const activeProducts = products.filter((p) => p.is_active).length;
    const lowStockCount = products.filter((p) => {
      const status = p.inventory?.stock_status;
      return status === "low_stock" || status === "out_of_stock";
    }).length;
    const codOrdersCount = orders.filter((o) => o.payment_method === "cod").length;

    return {
      totalSales,
      totalOrders: orders.length,
      codOrdersCount,
      activeProducts,
      totalProducts: products.length,
      lowStockCount,
    };
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== "all" && p.category_id !== productCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, productQuery, productCategoryFilter]);

  const productCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      if (!p.category_id) continue;
      counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const inventorySummary = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const p of products) {
      const s = p.inventory?.stock_status ?? "out_of_stock";
      if (s === "in_stock") inStock++;
      else if (s === "low_stock") lowStock++;
      else outOfStock++;
    }
    return { inStock, lowStock, outOfStock, alerts: lowStock + outOfStock };
  }, [products]);

  const filteredInventory = useMemo(() => {
    const q = inventoryQuery.trim().toLowerCase();
    return products.filter((p) => {
      const s = p.inventory?.stock_status ?? "out_of_stock";
      if (inventoryStatusFilter === "alerts") {
        if (s !== "low_stock" && s !== "out_of_stock") return false;
      } else if (inventoryStatusFilter !== "all" && s !== inventoryStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, inventoryQuery, inventoryStatusFilter]);

  const filteredOrders = orders;

  const openAddProduct = () => {
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      category_id: categories[0]?.id ?? "",
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p: AdminProductRow) => {
    const normalizedSpecs = Array.isArray(p.specifications)
      ? p.specifications
          .filter(
            (s): s is AdminProductSpec =>
              Boolean(s && typeof s.label === "string" && typeof s.value === "string")
          )
          .map((s) => ({ label: s.label, value: s.value }))
      : [];

    setProductForm({
      id: p.id,
      name: p.name,
      sku: p.sku,
      slug: p.slug,
      category_id: p.category_id ?? categories[0]?.id ?? "",
      brand: p.brand,
      price: String(p.price),
      mrp: String(p.mrp),
      discount_percent: String(p.discount_percent),
      image: p.image,
      short_specs: p.short_specs ?? "",
      description: p.description,
      warranty: p.warranty,
      specifications: normalizedSpecs,
      stock_quantity: String(p.inventory?.stock_quantity ?? 0),
      low_stock_threshold: String(p.inventory?.low_stock_threshold ?? 5),
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setShowProductForm(true);
  };

  const uploadImageToStorage = async (
    file: File,
    folder: "products" | "categories" | "site" | "documents"
  ): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const data = (await res.json()) as { publicUrl?: string; error?: string };
    if (!res.ok || !data.publicUrl) {
      setNotice({ type: "err", text: data.error || "File upload failed." });
      return null;
    }
    return data.publicUrl;
  };

  const handleCategoryImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCategory) return;
    setUploadingAssetKey("category");
    setNotice(null);
    try {
      const publicUrl = await uploadImageToStorage(file, "categories");
      if (publicUrl) {
        setEditingCategory((prev) => (prev ? { ...prev, image: publicUrl } : prev));
        setNotice({ type: "ok", text: "Category image uploaded to Supabase Storage." });
      }
    } catch {
      setNotice({ type: "err", text: "Category image upload failed." });
    } finally {
      setUploadingAssetKey(null);
      e.target.value = "";
    }
  };

  const handleSiteImageUpload = async (
    key: keyof typeof settings.homepageContent,
    e: ChangeEvent<HTMLInputElement>,
    folder: "site" | "documents" = "site"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAssetKey(key);
    setNotice(null);
    try {
      const publicUrl = await uploadImageToStorage(file, folder);
      if (publicUrl) {
        setSettings((prev) => ({
          ...prev,
          homepageContent: { ...prev.homepageContent, [key]: publicUrl },
        }));
        setNotice({
          type: "ok",
          text:
            folder === "documents"
              ? "Document uploaded to Supabase Storage. Click Save Changes to publish."
              : "Image uploaded to Supabase Storage. Click Save Changes to publish.",
        });
      }
    } catch {
      setNotice({ type: "err", text: folder === "documents" ? "Document upload failed." : "Image upload failed." });
    } finally {
      setUploadingAssetKey(null);
      e.target.value = "";
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { publicUrl?: string; error?: string };
      if (!res.ok || !data.publicUrl) {
        setNotice({
          type: "err",
          text: data.error || "Image upload failed.",
        });
      } else {
        setProductForm((prev) => ({ ...prev, image: data.publicUrl! }));
        setNotice({
          type: "ok",
          text: "Product image uploaded to Supabase Storage.",
        });
      }
    } catch {
      setNotice({
        type: "err",
        text: "Image upload failed. Check your connection and try a JPG, PNG, WebP, or SVG under 5 MB.",
      });
    } finally {
      e.target.value = "";
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const stockQuantity = parseInventoryValue(productForm.stock_quantity);
    const lowStockThreshold = parseInventoryValue(productForm.low_stock_threshold);
    if (stockQuantity === null || lowStockThreshold === null) {
      setNotice({
        type: "err",
        text: "Stock quantity and low-stock threshold must be whole numbers greater than or equal to zero.",
      });
      return;
    }
    setBusy(true);
    setNotice(null);

    const priceNum = Number(productForm.price);
    const mrpNum = Number(productForm.mrp || productForm.price);
    const discountNum =
      productForm.discount_percent.trim() !== ""
        ? Number(productForm.discount_percent)
        : mrpNum > priceNum && mrpNum > 0
          ? Math.round(((mrpNum - priceNum) / mrpNum) * 100)
          : 0;

    const cleanSpecifications = productForm.specifications
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const payload = {
      name: productForm.name,
      sku: productForm.sku.trim() || undefined,
      slug: productForm.slug || undefined,
      category_id: productForm.category_id,
      brand: productForm.brand,
      price: priceNum,
      mrp: mrpNum,
      discount_percent: discountNum,
      image: productForm.image,
      short_specs: productForm.short_specs,
      description: productForm.description,
      warranty: productForm.warranty,
      specifications: cleanSpecifications,
      stock_quantity: stockQuantity,
      low_stock_threshold: lowStockThreshold,
      is_featured: productForm.is_featured,
      is_active: productForm.is_active,
    };

    try {
      const isEdit = Boolean(productForm.id);
      const res = await fetch(
        isEdit ? `/api/admin/products/${productForm.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as {
        product?: AdminProductRow;
        error?: string;
      };
      if (!res.ok || !data.product) {
        setNotice({ type: "err", text: data.error || "Could not save product." });
      } else {
        const savedProduct = data.product;
        setProducts((prev) =>
          isEdit
            ? prev.map((item) => (item.id === savedProduct.id ? savedProduct : item))
            : [savedProduct, ...prev]
        );
        setShowProductForm(false);
        setNotice({
          type: "ok",
          text: isEdit ? "Product updated." : "Product created.",
        });
        router.refresh();
      }
    } catch {
      setNotice({ type: "err", text: "Failed to save product." });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setNotice({ type: "err", text: data.error || "Delete failed." });
      } else {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setNotice({ type: "ok", text: `Deleted "${name}".` });
      }
    } catch {
      setNotice({ type: "err", text: "Delete failed." });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      const data = (await res.json()) as {
        category?: AdminCategoryRow;
        error?: string;
      };
      if (!res.ok || !data.category) {
        setNotice({ type: "err", text: data.error || "Category error." });
      } else {
        setCategories((prev) =>
          [...prev, data.category!].sort((a, b) => a.sort_order - b.sort_order)
        );
        setNewCategoryName("");
        setNotice({ type: "ok", text: `Category "${data.category.name}" added.` });
        router.refresh();
      }
    } catch {
      setNotice({ type: "err", text: "Network error while creating category." });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCategoryEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCategory) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingCategory.id,
          name: editingCategory.name.trim(),
          slug: editingCategory.slug.trim(),
          image: editingCategory.image.trim(),
          sort_order: Number(editingCategory.sort_order || 0),
          is_active: editingCategory.is_active,
        }),
      });
      const data = (await res.json()) as {
        category?: AdminCategoryRow;
        error?: string;
      };
      if (!res.ok || !data.category) {
        setNotice({ type: "err", text: data.error || "Failed to update category." });
      } else {
        const updated = data.category;
        setCategories((prev) =>
          prev
            .map((c) => (c.id === updated.id ? updated : c))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
        setProducts((prev) =>
          prev.map((p) =>
            p.category_id === updated.id
              ? {
                  ...p,
                  categories: {
                    id: updated.id,
                    name: updated.name,
                    slug: updated.slug,
                  },
                }
              : p
          )
        );
        setEditingCategory(null);
        setNotice({ type: "ok", text: `Category "${updated.name}" updated.` });
        router.refresh();
      }
    } catch {
      setNotice({ type: "err", text: "Network error while updating category." });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: AdminCategoryRow) => {
    if (!window.confirm(`Delete category "${cat.name}"? This cannot be undone.`)) {
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/categories?id=${encodeURIComponent(cat.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Failed to delete category." });
      } else {
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        if (editingCategory?.id === cat.id) setEditingCategory(null);
        setNotice({ type: "ok", text: `Category "${cat.name}" deleted.` });
        router.refresh();
      }
    } catch {
      setNotice({ type: "err", text: "Network error while deleting category." });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCategory = async (cat: AdminCategoryRow) => {
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cat.id, is_active: !cat.is_active }),
      });
      if (res.ok) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === cat.id ? { ...c, is_active: !c.is_active } : c
          )
        );
        router.refresh();
      } else {
        const data = (await res.json()) as { error?: string };
        setNotice({ type: "err", text: data.error || "Failed to update category." });
      }
    } catch {
      setNotice({ type: "err", text: "Network error while updating category." });
    }
  };

  const adjustDraftStock = (p: AdminProductRow, delta: number) => {
    const edit = stockEdits[p.id];
    const currentQty =
      parseInventoryValue(edit?.qty ?? p.inventory?.stock_quantity ?? 0) ?? 0;
    const nextQty = Math.max(0, currentQty + delta);
    const threshold =
      edit?.threshold ?? String(p.inventory?.low_stock_threshold ?? 5);
    setStockEdits((prev) => ({
      ...prev,
      [p.id]: { qty: String(nextQty), threshold },
    }));
  };

  const handleSaveStock = async (p: AdminProductRow) => {
    const edit = stockEdits[p.id];
    const qty = parseInventoryValue(edit?.qty ?? p.inventory?.stock_quantity ?? 0);
    const threshold = parseInventoryValue(
      edit?.threshold ?? p.inventory?.low_stock_threshold ?? 5
    );
    if (qty === null || threshold === null) {
      setNotice({
        type: "err",
        text: "Stock and threshold must be whole numbers between 0 and 2,147,483,647.",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stock_quantity: qty,
          low_stock_threshold: threshold,
        }),
      });
      const data = (await res.json()) as {
        product?: AdminProductRow;
        error?: string;
      };
      if (res.ok && data.product) {
        setProducts((prev) =>
          prev.map((item) => (item.id === p.id ? data.product! : item))
        );
        setStockEdits((prev) => {
          const next = { ...prev };
          delete next[p.id];
          return next;
        });
        setNotice({ type: "ok", text: `Stock updated for ${p.sku}.` });
        router.refresh();
      } else {
        setNotice({ type: "err", text: data.error || "Stock update failed." });
      }
    } catch {
      setNotice({ type: "err", text: "Network error while updating stock." });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOrder = async (order: AdminOrderRow) => {
    const confirmed = window.confirm(
      `Delete order ${order.order_number} permanently?\n\nIts order items will also be deleted. Product inventory and other orders will NOT be affected.`
    );
    if (!confirmed) return;

    setUpdatingOrderIds((prev) => new Set(prev).add(order.id));
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Failed to delete order." });
      } else {
        setOrders((prev) => prev.filter((o) => o.id !== order.id));
        setOrdersCount((count) => Math.max(0, count - 1));
        setNotice({ type: "ok", text: `Order ${order.order_number} deleted.` });
        setOrdersRefreshKey((key) => key + 1);
      }
    } catch {
      setNotice({ type: "err", text: "Network error while deleting order." });
    } finally {
      setUpdatingOrderIds((prev) => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingOrderIds((prev) => new Set(prev).add(orderId));
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as {
        error?: string;
        stockAction?: "restored" | "deducted" | "none";
        order?: { status?: OrderStatus };
      };
      if (res.ok) {
        const savedStatus = data.order?.status ?? status;
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: savedStatus } : o))
        );
        setNotice({ type: "ok", text: data.stockAction === "restored" ? "Order cancelled and stock restored." : data.stockAction === "deducted" ? "Order reopened and stock deducted." : "Order status updated." });
        setOrdersRefreshKey((key) => key + 1);
      } else {
        setNotice({ type: "err", text: data.error || "Order update failed." });
      }
    } catch {
      setNotice({ type: "err", text: "Network error while updating order." });
    } finally {
      setUpdatingOrderIds((prev) => {
        const next = new Set(prev);
        next.delete(orderId);
        return next;
      });
    }
  };

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gst_rate_percent: settings.gstRatePercent,
          is_price_inclusive: settings.isPriceInclusive,
          business_name: settings.businessName, business_tagline: settings.businessTagline,
          business_description: settings.businessDescription, primary_phones: settings.primaryPhones,
          support_phones: settings.supportPhones, whatsapp_number: settings.whatsappNumber,
          email: settings.email, address: settings.address, business_hours: settings.businessHours,
          facebook_url: settings.facebookUrl, instagram_url: settings.instagramUrl,
          investment_contact_person: settings.investmentContactPerson,
          investment_whatsapp_display: settings.investmentWhatsappDisplay,
          investment_whatsapp_url: settings.investmentWhatsappUrl, angel_one_url: settings.angelOneUrl,
          homepage_content: settings.homepageContent,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        siteSettings?: SiteSettings;
      };
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Failed to save GST settings." });
      } else {
        if (data.siteSettings) {
          setSettings(data.siteSettings);
          setLastSavedSettings(data.siteSettings);
          setSavedSettingsSnapshot(JSON.stringify(data.siteSettings));
        } else {
          setLastSavedSettings(settings);
          setSavedSettingsSnapshot(JSON.stringify(settings));
        }
        setNotice({ type: "ok", text: "Website settings saved." });
        router.refresh();
      }
    } catch {
      setNotice({ type: "err", text: "Network error while saving settings." });
    } finally {
      setBusy(false);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Package }> = [
    { id: "overview", label: "Dashboard", icon: Home },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderKanban },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "inventory", label: "Inventory", icon: Boxes },
    { id: "images", label: "Website Images", icon: Upload },
    { id: "business", label: "Business Settings", icon: Settings },
  ];

  return (
    <div className="space-y-5 print:space-y-0">
      {/* Top Tabs (Responsive across Mobile & Tablet) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden lg:hidden">
        <div className="inline-flex shrink-0 gap-1 rounded-xl border border-[#E8E2D8] bg-white p-1 shadow-2xs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateToTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-admin-navy text-admin-gold"
                    : "text-admin-navy/75 hover:bg-admin-cream hover:text-admin-navy"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

      </div>

      {notice && (
        <div
          role={notice.type === "err" ? "alert" : "status"}
          className={`flex items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium print:hidden ${
            notice.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-brand-red/30 bg-brand-red/5 text-brand-red"
          }`}
        >
          <span className="flex items-center gap-2">
            {notice.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="rounded px-1.5 py-0.5 text-[11px] font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* DASHBOARD TAB */}
      {activeTab === "overview" && (
        <div className="space-y-5 print:hidden">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-[#E8E2D8] bg-gradient-to-r from-[#FAF4E8] via-[#F6EFE0] to-[#EADDC3] px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-admin-navy sm:text-3xl">
                  Welcome Back!
                </h2>
                <p className="mt-1 text-xs text-admin-navy/70 sm:text-sm">
                  Manage your website content, products, and orders from one place.
                </p>
                <span className="mt-3 block h-0.5 w-12 rounded-full bg-admin-gold" />
              </div>
              <button
                type="button"
                onClick={() => navigateToTab("images")}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-admin-navy px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-admin-navy-light cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5 text-admin-gold" />
                Manage Website Images
              </button>
            </div>
          </div>

          {/* Quick Stats + Recent Activity */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E8E2D8] bg-white p-5 shadow-2xs lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-admin-navy">Quick Stats</h3>
                <span className="rounded-full bg-admin-cream px-2.5 py-0.5 text-[10px] font-semibold text-admin-navy/70">
                  Live from Supabase
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#E8E2D8] bg-[#F5F7FA] p-3.5">
                  <ShoppingBag className="h-4 w-4 text-admin-navy" />
                  <p className="mt-2 text-xl font-extrabold text-admin-navy">{stats.totalOrders}</p>
                  <p className="text-[11px] font-medium text-admin-navy/60">Orders</p>
                </div>
                <div className="rounded-xl border border-[#E8E2D8] bg-[#F3F8F5] p-3.5">
                  <Package className="h-4 w-4 text-emerald-700" />
                  <p className="mt-2 text-xl font-extrabold text-admin-navy">{stats.activeProducts}</p>
                  <p className="text-[11px] font-medium text-admin-navy/60">Products</p>
                </div>
                <div className="rounded-xl border border-[#E8E2D8] bg-[#FAF4E8] p-3.5">
                  <FolderKanban className="h-4 w-4 text-admin-gold-dark" />
                  <p className="mt-2 text-xl font-extrabold text-admin-navy">{categories.length}</p>
                  <p className="text-[11px] font-medium text-admin-navy/60">Categories</p>
                </div>
                <div className="rounded-xl border border-[#E8E2D8] bg-[#F7F5FC] p-3.5">
                  <IndianRupee className="h-4 w-4 text-admin-navy" />
                  <p className="mt-2 truncate text-xl font-extrabold text-admin-navy">
                    {formatINR(stats.totalSales)}
                  </p>
                  <p className="text-[11px] font-medium text-admin-navy/60">Revenue</p>
                </div>
              </div>
              {stats.lowStockCount > 0 && (
                <button
                  type="button"
                  onClick={() => navigateToTab("inventory")}
                  className="mt-3 flex w-full items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    {stats.lowStockCount} product(s) are low or out of stock
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-[#E8E2D8] bg-white p-5 shadow-2xs lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-admin-navy">Recent Orders</h3>
                <button
                  type="button"
                  onClick={() => navigateToTab("orders")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-admin-gold-dark hover:underline cursor-pointer"
                >
                  View All
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="mt-4 text-xs text-admin-navy/60">No orders recorded yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#EFEAE0]">
                  {orders.slice(0, 4).map((o) => (
                    <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-admin-navy">
                          {o.order_number} · {o.customer_name}
                        </p>
                        <p className="text-[11px] text-admin-navy/55">{o.customer_mobile}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs font-extrabold text-admin-navy">
                          {formatINR(Number(o.final_payable_amount))}
                        </p>
                        <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[10px] font-semibold capitalize text-admin-navy/75">
                          {o.status.replaceAll("_", " ")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS & CATEGORIES TAB */}
      {activeTab === "products" && (
        <div className="space-y-5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-brand-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-charcoal/45" />
                <input
                  type="search"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Search by name, SKU, brand..."
                  className="h-9 w-full rounded-md border border-border-subtle bg-surface-muted/50 pl-8 pr-3 text-xs focus:border-brand-red focus:bg-brand-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by category"
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="h-9 rounded-md border border-border-subtle bg-brand-white px-3 text-xs focus:border-brand-red focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openAddProduct}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand-red px-4 text-xs font-semibold text-brand-white hover:bg-brand-red-dark cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              className="space-y-4 rounded-xl border border-brand-gold/40 bg-brand-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <h3 className="text-sm font-bold text-brand-charcoal">
                  {productForm.id ? "Edit Product" : "Add New Product"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="text-xs font-semibold text-brand-charcoal/60 hover:text-brand-red cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Product Name *
                  </label>
                  <input
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Category *
                  </label>
                  <select
                    required
                    value={productForm.category_id}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        category_id: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs focus:border-brand-red focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Brand *
                  </label>
                  <input
                    required
                    value={productForm.brand}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, brand: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, price: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    MRP (₹) <span className="font-normal text-brand-charcoal/50">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Same as selling price"
                    value={productForm.mrp}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, mrp: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Auto from MRP"
                    value={productForm.discount_percent}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        discount_percent: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.stock_quantity}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        stock_quantity: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Low Stock Alert Threshold
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.low_stock_threshold}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        low_stock_threshold: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Warranty
                  </label>
                  <input
                    value={productForm.warranty}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, warranty: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    URL Slug (auto if blank)
                  </label>
                  <input
                    value={productForm.slug}
                    placeholder="auto-from-name"
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, slug: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Product Image (Supabase Storage Upload or URL)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-surface-muted p-2">
                      <SafeImage
                        src={productForm.image}
                        alt="Product image preview"
                        fallbackLabel="No product image"
                        fill
                        sizes="112px"
                        className="object-contain"
                      />
                    </div>
                    <input
                      value={productForm.image}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, image: e.target.value }))
                      }
                      className="h-9 min-w-0 flex-1 rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                    />
                    <label className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface-muted px-3 text-xs font-semibold hover:border-brand-gold cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-brand-red" />
                      {uploadingImage
                        ? "Uploading..."
                        : productForm.image
                          ? "Replace"
                          : "Upload"}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.svg,image/jpeg,image/png,image/webp,image/svg+xml"
                        disabled={uploadingImage || busy}
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                    {productForm.image && (
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({ ...prev, image: "" }))
                        }
                        disabled={uploadingImage || busy}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle px-3 text-xs font-semibold text-brand-red hover:bg-brand-red/5 disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[10px] text-brand-charcoal/50">
                    JPG, PNG, WebP, or SVG · Max 5 MB · Saved in Supabase Storage.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Short Specs
                  </label>
                  <input
                    value={productForm.short_specs}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        short_specs: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  className="w-full rounded-md border border-border-subtle px-3 py-2 text-xs focus:border-brand-red focus:outline-none"
                />
              </div>

              <div className="space-y-2 rounded-lg border border-border-subtle bg-surface-muted/40 p-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">
                    Technical Specifications ({productForm.specifications.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm((p) => ({
                        ...p,
                        specifications: [
                          ...p.specifications,
                          { label: "", value: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-brand-white px-2.5 py-1 text-[11px] font-semibold hover:border-brand-gold cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-brand-red" />
                    Add Spec Row
                  </button>
                </div>

                {productForm.specifications.length === 0 ? (
                  <p className="text-[11px] text-brand-charcoal/55">
                    No specifications added yet. Click &ldquo;Add Spec Row&rdquo; to add key-value details (e.g. Cores / Threads, Socket, Warranty).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {productForm.specifications.map((spec, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          value={spec.label}
                          placeholder="Label (e.g. Socket)"
                          onChange={(e) =>
                            setProductForm((p) => ({
                              ...p,
                              specifications: p.specifications.map((item, i) =>
                                i === idx ? { ...item, label: e.target.value } : item
                              ),
                            }))
                          }
                          className="h-8 w-1/3 rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs focus:border-brand-red focus:outline-none"
                        />
                        <input
                          value={spec.value}
                          placeholder="Value (e.g. LGA 1700)"
                          onChange={(e) =>
                            setProductForm((p) => ({
                              ...p,
                              specifications: p.specifications.map((item, i) =>
                                i === idx ? { ...item, value: e.target.value } : item
                              ),
                            }))
                          }
                          className="h-8 flex-1 rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs focus:border-brand-red focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm((p) => ({
                              ...p,
                              specifications: p.specifications.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          aria-label="Remove specification row"
                          className="rounded-md border border-border-subtle bg-brand-white p-1.5 text-brand-red hover:bg-brand-red/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs">
                <label className="inline-flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        is_active: e.target.checked,
                      }))
                    }
                  />
                  Active (visible to customers)
                </label>

                <label className="inline-flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        is_featured: e.target.checked,
                      }))
                    }
                  />
                  Featured
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy || uploadingImage}
                  className="h-9 rounded-md bg-brand-red px-5 text-xs font-semibold text-brand-white hover:bg-brand-red-dark disabled:opacity-60 cursor-pointer"
                >
                  {busy ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          )}

          {/* Products Table */}
          <div className="overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-muted/70 text-[11px] uppercase text-brand-charcoal/65">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price / MRP</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-surface-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-surface-muted p-1.5">
                            <SafeImage
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="64px"
                              className="object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-brand-charcoal">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-brand-charcoal/55">
                              {p.sku} · {p.brand}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {p.categories?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-brand-red">
                          {formatINR(Number(p.price))}
                        </span>
                        <span className="ml-1.5 text-[11px] text-brand-charcoal/50 line-through">
                          {formatINR(Number(p.mrp))}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {p.inventory?.stock_quantity ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            p.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-brand-charcoal/10 text-brand-charcoal/60"
                          }`}
                        >
                          {p.is_active ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            title="Edit Product"
                            className="rounded-md border border-border-subtle p-1.5 hover:border-brand-gold cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            title="Delete Product"
                            className="rounded-md border border-border-subtle p-1.5 text-brand-red hover:bg-brand-red/10 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-xs text-admin-navy/60"
                      >
                        No products found. Click &ldquo;Add Product&rdquo; to create your first product.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === "categories" && (
        <div className="space-y-5 print:hidden">
          <div className="rounded-2xl border border-[#E8E2D8] bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-brand-charcoal">
                  Manage Categories ({categories.length})
                </h3>
                <p className="text-[11px] text-brand-charcoal/55">
                  Create, edit, toggle visibility, or safely delete unused categories.
                </p>
              </div>
              <form
                onSubmit={handleCreateCategory}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name (e.g. Power Supplies)"
                  className="h-9 w-56 rounded-md border border-border-subtle px-3 text-xs focus:border-brand-red focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 rounded-md bg-brand-charcoal px-4 text-xs font-semibold text-brand-white hover:bg-brand-charcoal-light disabled:opacity-60 cursor-pointer"
                >
                  Add Category
                </button>
              </form>
            </div>

            {editingCategory && (
              <form
                onSubmit={handleSaveCategoryEdit}
                className="grid gap-3 rounded-lg border border-brand-gold/40 bg-surface-muted/40 p-4 sm:grid-cols-2 lg:grid-cols-5"
              >
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Category Name *
                  </label>
                  <input
                    required
                    value={editingCategory.name}
                    onChange={(e) =>
                      setEditingCategory((c) =>
                        c ? { ...c, name: e.target.value } : c
                      )
                    }
                    className="h-8 w-full rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Slug *
                  </label>
                  <input
                    required
                    value={editingCategory.slug}
                    onChange={(e) =>
                      setEditingCategory((c) =>
                        c ? { ...c, slug: e.target.value } : c
                      )
                    }
                    className="h-8 w-full rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Category Image (Upload or URL)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border border-border-subtle bg-brand-white">
                      <SafeImage
                        src={editingCategory.image}
                        alt="Category preview"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <input
                      value={editingCategory.image}
                      onChange={(e) =>
                        setEditingCategory((c) =>
                          c ? { ...c, image: e.target.value } : c
                        )
                      }
                      className="h-8 min-w-0 flex-1 rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs focus:border-brand-red focus:outline-none"
                    />
                    <label className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-border-subtle bg-brand-white px-2.5 text-[11px] font-semibold hover:border-brand-gold cursor-pointer">
                      <Upload className="h-3 w-3 text-brand-red" />
                      {uploadingAssetKey === "category"
                        ? "..."
                        : editingCategory.image
                          ? "Replace"
                          : "Upload"}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.svg,image/jpeg,image/png,image/webp,image/svg+xml"
                        onChange={handleCategoryImageUpload}
                        className="sr-only"
                      />
                    </label>
                    {editingCategory.image && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCategory((c) => (c ? { ...c, image: "" } : c))
                        }
                        title="Remove image"
                        className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-brand-white px-2 text-brand-red hover:bg-brand-red/5 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editingCategory.sort_order}
                    onChange={(e) =>
                      setEditingCategory((c) =>
                        c ? { ...c, sort_order: e.target.value } : c
                      )
                    }
                    className="h-8 w-full rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs focus:border-brand-red focus:outline-none"
                  />
                </div>
                <div className="flex items-end justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="h-8 rounded-md border border-border-subtle bg-brand-white px-3 text-xs font-semibold hover:bg-surface-muted cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="h-8 rounded-md bg-brand-red px-4 text-xs font-semibold text-brand-white hover:bg-brand-red-dark disabled:opacity-60 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-lg border border-border-subtle">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-muted/70 text-[11px] uppercase text-brand-charcoal/65">
                  <tr>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Slug</th>
                    <th className="px-3 py-2.5">Products</th>
                    <th className="px-3 py-2.5">Order</th>
                    <th className="px-3 py-2.5">Visibility</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {categories.map((cat) => {
                    const prodCount = productCountByCategory.get(cat.id) ?? 0;
                    return (
                      <tr key={cat.id} className="hover:bg-surface-muted/30">
                        <td className="px-3 py-2.5 font-semibold text-brand-charcoal">
                          <div className="flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="h-6 w-6 rounded object-contain bg-surface-muted"
                            />
                            <span>{cat.name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-brand-charcoal/65">
                          {cat.slug}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-semibold">
                            {prodCount}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-brand-charcoal/70">
                          {cat.sort_order}
                        </td>
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleCategory(cat)}
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                              cat.is_active
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-brand-charcoal/10 text-brand-charcoal/60"
                            }`}
                          >
                            {cat.is_active ? "Active" : "Hidden"}
                          </button>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingCategory({
                                  id: cat.id,
                                  name: cat.name,
                                  slug: cat.slug,
                                  image: cat.image,
                                  sort_order: String(cat.sort_order),
                                  is_active: cat.is_active,
                                })
                              }
                              title="Edit Category"
                              aria-label={`Edit ${cat.name}`}
                              className="rounded-md border border-border-subtle p-1.5 hover:border-brand-gold cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              title={
                                prodCount > 0
                                  ? `${prodCount} product(s) assigned`
                                  : "Delete Category"
                              }
                              aria-label={`Delete ${cat.name}`}
                              className={`rounded-md border border-border-subtle p-1.5 cursor-pointer ${
                                prodCount > 0
                                  ? "text-brand-charcoal/35 hover:bg-surface-muted"
                                  : "text-brand-red hover:bg-brand-red/10"
                              }`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* INVENTORY TAB */}
      {activeTab === "inventory" && (
        <div className="space-y-4 print:hidden">
          {inventorySummary.alerts > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Low-Stock Alert:</strong> {inventorySummary.lowStock} low stock and{" "}
                  {inventorySummary.outOfStock} out-of-stock product(s) need attention.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInventoryStatusFilter("alerts")}
                className="rounded-md bg-amber-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                View Alerts Only ({inventorySummary.alerts})
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-brand-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-charcoal/45" />
                <input
                  type="search"
                  value={inventoryQuery}
                  onChange={(e) => setInventoryQuery(e.target.value)}
                  placeholder="Search SKU, product, brand..."
                  className="h-9 w-full rounded-md border border-border-subtle bg-surface-muted/50 pl-8 pr-3 text-xs focus:border-brand-red focus:bg-brand-white focus:outline-none"
                />
              </div>

              {(
                [
                  { id: "all", label: `All (${products.length})` },
                  { id: "in_stock", label: `In Stock (${inventorySummary.inStock})` },
                  { id: "alerts", label: `Alerts (${inventorySummary.alerts})` },
                  { id: "out_of_stock", label: `Out (${inventorySummary.outOfStock})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setInventoryStatusFilter(pill.id)}
                  className={`h-8 rounded-full border px-3 text-[11px] font-semibold cursor-pointer ${
                    inventoryStatusFilter === pill.id
                      ? "border-brand-red bg-brand-red text-brand-white"
                      : "border-border-subtle bg-brand-white text-brand-charcoal hover:border-brand-gold"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

          </div>

          <div className="overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-muted/70 text-[11px] uppercase text-brand-charcoal/65">
                  <tr>
                    <th className="px-4 py-3">SKU &amp; Product</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Stock Qty</th>
                    <th className="px-4 py-3">Low Threshold</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredInventory.map((p) => {
                    const edit = stockEdits[p.id];
                    const qty = edit?.qty ?? String(p.inventory?.stock_quantity ?? 0);
                    const threshold =
                      edit?.threshold ??
                      String(p.inventory?.low_stock_threshold ?? 5);
                    const status = p.inventory?.stock_status ?? "out_of_stock";
                    const hasDraft = Boolean(edit);

                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-brand-white p-1">
                              <SafeImage src={p.image} alt={p.name} fill sizes="48px" className="object-contain" />
                            </div>
                            <div>
                              <div className="font-semibold">{p.name}</div>
                              <div className="text-[11px] text-brand-charcoal/55">
                                {p.sku} · {p.brand}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              status === "in_stock"
                                ? "bg-emerald-50 text-emerald-700"
                                : status === "low_stock"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-brand-red/10 text-brand-red"
                            }`}
                          >
                            {status.replaceAll("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => adjustDraftStock(p, -1)}
                              className="h-8 w-7 rounded border border-border-subtle bg-surface-muted text-xs font-bold hover:border-brand-gold cursor-pointer"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={qty}
                              onChange={(e) =>
                                setStockEdits((prev) => ({
                                  ...prev,
                                  [p.id]: { qty: e.target.value, threshold },
                                }))
                              }
                              className="h-8 w-20 rounded-md border border-border-subtle px-2 text-center text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => adjustDraftStock(p, 1)}
                              className="h-8 w-7 rounded border border-border-subtle bg-surface-muted text-xs font-bold hover:border-brand-gold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={threshold}
                            onChange={(e) =>
                              setStockEdits((prev) => ({
                                ...prev,
                                [p.id]: { qty, threshold: e.target.value },
                              }))
                            }
                            className="h-8 w-20 rounded-md border border-border-subtle px-2 text-xs"
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveStock(p)}
                              disabled={busy}
                              className={`rounded-md px-3 py-1.5 text-xs font-semibold text-brand-white cursor-pointer ${
                                hasDraft
                                  ? "bg-emerald-600 hover:bg-emerald-700"
                                  : "bg-brand-red hover:bg-brand-red-dark"
                              }`}
                            >
                              Save
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredInventory.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-xs text-brand-charcoal/60"
                      >
                        No inventory items match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COD ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="space-y-4 print:hidden">
          <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-brand-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-sm font-bold text-brand-charcoal">
              COD &amp; Store Orders ({ordersCount})
            </h2>
            <div className="grid gap-2 sm:grid-cols-3 lg:flex lg:items-center">
              <input
                aria-label="Search orders"
                placeholder="Search order, customer, phone or email"
                value={orderQuery}
                onChange={(e) => {
                  setOrderQuery(e.target.value);
                  setOrderPage(1);
                }}
                className="h-9 w-full rounded-lg border border-border-subtle bg-surface-muted/40 px-3 text-xs focus:border-brand-red focus:bg-brand-white focus:outline-none lg:w-64"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value);
                  setOrderPage(1);
                }}
                className="h-9 rounded-lg border border-border-subtle bg-brand-white px-3 text-xs focus:border-brand-red focus:outline-none"
              >
                <option value="all">All Statuses</option>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Payment method"
                value={orderPaymentFilter}
                onChange={(e) => {
                  setOrderPaymentFilter(e.target.value);
                  setOrderPage(1);
                }}
                className="h-9 rounded-lg border border-border-subtle bg-brand-white px-3 text-xs focus:border-brand-red focus:outline-none"
              >
                <option value="all">All Payments</option>
                <option value="cod">Cash on Delivery</option>
                <option value="upi_qr">UPI QR</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-brand-white px-4 py-2.5 text-xs shadow-2xs">
            <span className="font-medium text-brand-charcoal/70">
              Page {orderPage} of {Math.max(1, Math.ceil(ordersCount / 15))}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={orderPage <= 1}
                onClick={() => setOrderPage((p) => p - 1)}
                className="rounded-lg border border-border-subtle bg-brand-white px-3 py-1.5 font-semibold transition-colors hover:border-brand-gold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={orderPage >= Math.ceil(ordersCount / 15)}
                onClick={() => setOrderPage((p) => p + 1)}
                className="rounded-lg border border-border-subtle bg-brand-white px-3 py-1.5 font-semibold transition-colors hover:border-brand-gold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-muted/70 text-[11px] uppercase text-brand-charcoal/65">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Total (With GST)</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 align-top">
                        <div className="font-bold text-brand-charcoal">
                          {o.order_number}
                        </div>
                        <div className="text-[11px] uppercase text-brand-charcoal/55">
                          {o.payment_method}
                        </div>
                        {o.utr_reference && (
                          <div className="mt-1 text-[11px] font-semibold text-brand-charcoal/70">
                            UTR: {o.utr_reference}
                          </div>
                        )}
                        <div className="mt-1 text-[10px] text-brand-charcoal/50">
                          {new Date(o.created_at).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="font-semibold">{o.customer_name}</div>
                        <div className="text-[11px] text-brand-charcoal/65">
                          {o.customer_mobile} · {o.customer_email}
                        </div>
                        <div className="mt-0.5 max-w-xs text-[11px] text-brand-charcoal/60">
                          {o.delivery_address}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {(o.order_items ?? []).map((item) => (
                          <div key={item.id} className="text-[11px]">
                            {item.quantity}x {item.product_name}
                            <div className="text-[10px] text-brand-charcoal/55">
                              {item.product_sku} · {formatINR(Number(item.line_total))}
                            </div>
                          </div>
                        ))}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="font-bold text-brand-red">
                          {formatINR(Number(o.final_payable_amount))}
                        </div>
                        <div className="text-[11px] text-brand-charcoal/55">
                          GST ({o.gst_rate_percent}%):{" "}
                          {formatINR(Number(o.gst_amount))}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center gap-2">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                o.id,
                                e.target.value as OrderStatus
                              )
                            }
                            disabled={updatingOrderIds.has(o.id)}
                            className="h-8 rounded-md border border-border-subtle bg-brand-white px-2 text-xs font-semibold focus:border-brand-red focus:outline-none"
                          >
                            {ORDER_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(o)}
                            disabled={updatingOrderIds.has(o.id)}
                            title={`Delete order ${o.order_number}`}
                            aria-label={`Delete order ${o.order_number}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-brand-white text-brand-red transition-colors hover:border-brand-red hover:bg-brand-red/5 disabled:opacity-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-xs text-brand-charcoal/60"
                      >
                        No orders match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* WEBSITE IMAGES TAB */}
      {activeTab === "images" && (
        <AdminSettingsTab
          mode="images"
          settings={settings}
          setSettings={setSettings}
          busy={busy}
          hasUnsavedChanges={hasUnsavedSettings}
          onDiscardChanges={handleDiscardSettings}
          uploadingAssetKey={uploadingAssetKey}
          onSaveSettings={handleSaveSettings}
          onSiteImageUpload={handleSiteImageUpload}
        />
      )}

      {/* BUSINESS SETTINGS TAB */}
      {activeTab === "business" && (
        <AdminSettingsTab
          mode="business"
          settings={settings}
          setSettings={setSettings}
          busy={busy}
          hasUnsavedChanges={hasUnsavedSettings}
          onDiscardChanges={handleDiscardSettings}
          uploadingAssetKey={uploadingAssetKey}
          onSaveSettings={handleSaveSettings}
          onSiteImageUpload={handleSiteImageUpload}
        />
      )}

    </div>
  );
}

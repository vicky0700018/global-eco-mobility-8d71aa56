import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BrandMark, Icon, type IconName } from "@/components/icons";
import { CategoriesTab } from "@/components/admin/CategoriesTab";
import { CompanyTab } from "@/components/admin/CompanyTab";
import { CustomersTab } from "@/components/admin/CustomersTab";
import { EnquiriesTab } from "@/components/admin/EnquiriesTab";
import { GalleryTab } from "@/components/admin/GalleryTab";
import { HomeContentEditor } from "@/components/admin/HomeContentEditor";
import { ManufacturingEditor } from "@/components/admin/ManufacturingEditor";
import { OrdersTab } from "@/components/admin/OrdersTab";
import { OverviewTab, type AdminTab } from "@/components/admin/OverviewTab";
import { ProductsTab } from "@/components/admin/ProductsTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/admin/")({
  head: () => seo(`Admin Dashboard | ${BRAND}`, "Manage products, orders, customers, enquiries and site content."),
  component: AdminDashboardPage,
});

const NAV_ITEMS: { id: AdminTab; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "products", label: "Products", icon: "box" },
  { id: "categories", label: "Categories", icon: "tag" },
  { id: "orders", label: "Orders", icon: "clipboard" },
  { id: "customers", label: "Customers", icon: "users" },
  { id: "enquiries", label: "Enquiries", icon: "inbox" },
  { id: "gallery", label: "Gallery", icon: "image" },
  { id: "content", label: "Home & Mfg", icon: "home" },
  { id: "company", label: "Company Info", icon: "building" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function AdminDashboardPage() {
  const { state, hydrated, set, notify } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [contentSubTab, setContentSubTab] = useState<"home" | "manufacturing">("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !state.session.admin) {
      void navigate({ to: "/admin/login" });
    }
  }, [hydrated, state.session.admin, navigate]);

  if (!hydrated || !state.session.admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4">
        <div className="skeleton h-64 w-full max-w-2xl rounded-3xl" aria-label="Loading admin dashboard" />
      </div>
    );
  }

  const pendingOrders = state.orders.filter((o) => o.status === "Pending").length;
  const newEnquiries = state.enquiries.filter((e) => e.status === "New").length;

  const selectTab = (next: AdminTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  const logout = () => {
    set((s) => ({ ...s, session: { ...s.session, admin: false } }));
    notify("Signed out of admin console", "info");
    void navigate({ to: "/admin/login" });
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === tab) ?? NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-surface">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-navy/60 backdrop-blur-xs lg:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-night text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <BrandMark className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold">Global Eco</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-eco">Admin Console</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden"
          >
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin sections">
          {NAV_ITEMS.map((item) => {
            const active = tab === item.id;
            const badge =
              item.id === "orders" && pendingOrders > 0
                ? pendingOrders
                : item.id === "enquiries" && newEnquiries > 0
                  ? newEnquiries
                  : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active ? "bg-primary text-white shadow-soft" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon name={item.icon} className="h-4 w-4" />
                  {item.label}
                </span>
                {badge !== null ? (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${active ? "bg-white/20 text-white" : "bg-eco text-white"}`}>
                    {badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
            <p className="truncate text-xs font-bold text-white">{state.admin.name}</p>
            <p className="truncate text-[11px] text-white/60">{state.admin.email}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-white/85 transition hover:bg-white/10"
            >
              <Icon name="eye" className="h-3.5 w-3.5" /> Store
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-white/85 transition hover:border-destructive hover:bg-destructive/20"
            >
              <Icon name="logout" className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-background/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-navy lg:hidden"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-navy sm:text-xl">{activeNav?.label ?? "Dashboard"}</h1>
              <p className="hidden text-xs text-muted-foreground sm:block">{state.company.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-input bg-card px-4 py-2 text-xs font-bold text-navy transition hover:border-primary hover:text-primary"
            >
              <Icon name="home" className="h-3.5 w-3.5" /> View Website
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {tab === "overview" ? <OverviewTab onNavigate={selectTab} /> : null}
            {tab === "products" ? <ProductsTab /> : null}
            {tab === "categories" ? <CategoriesTab /> : null}
            {tab === "orders" ? <OrdersTab /> : null}
            {tab === "customers" ? <CustomersTab /> : null}
            {tab === "enquiries" ? <EnquiriesTab /> : null}
            {tab === "gallery" ? <GalleryTab /> : null}
            {tab === "content" ? (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setContentSubTab("home")}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                      contentSubTab === "home"
                        ? "bg-primary text-primary-foreground shadow-soft"
                        : "border border-input bg-card text-navy hover:border-primary"
                    }`}
                  >
                    Homepage Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setContentSubTab("manufacturing")}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                      contentSubTab === "manufacturing"
                        ? "bg-primary text-primary-foreground shadow-soft"
                        : "border border-input bg-card text-navy hover:border-primary"
                    }`}
                  >
                    Manufacturing Content
                  </button>
                </div>
                {contentSubTab === "home" ? <HomeContentEditor /> : <ManufacturingEditor />}
              </div>
            ) : null}
            {tab === "company" ? <CompanyTab /> : null}
            {tab === "settings" ? <SettingsTab /> : null}
          </div>
        </main>
      </div>
    </div>
  );
}

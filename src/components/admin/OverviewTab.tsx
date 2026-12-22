import { Icon } from "@/components/icons";
import { btn } from "@/components/kit";
import { ORDER_STATUSES } from "@/data/types";
import { fmtDate, inr } from "@/lib/pricing";
import { useStore } from "@/store/store";
import { EnquiryStatusBadge, KpiCard, OrderStatusBadge, SectionCard } from "./shared";

export type AdminTab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "enquiries"
  | "gallery"
  | "content"
  | "company"
  | "settings";

export function OverviewTab({ onNavigate }: { onNavigate: (tab: AdminTab) => void }) {
  const { state } = useStore();

  const totalRevenue = state.orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const activeOrders = state.orders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length;
  const publishedProducts = state.products.filter((p) => p.published).length;
  const lowOrOutCount = state.products.filter((p) => p.stock !== "in").length;
  const openEnquiries = state.enquiries.filter((e) => e.status !== "Resolved").length;

  const recentOrders = state.orders
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const recentEnquiries = state.enquiries
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Revenue"
          value={inr(totalRevenue)}
          hint={`${state.orders.length} total orders recorded`}
          icon="bolt"
          tone="eco"
          onClick={() => onNavigate("orders")}
        />
        <KpiCard
          label="Active Orders"
          value={String(activeOrders)}
          hint="Pending, confirmed, processing or shipped"
          icon="clipboard"
          tone="primary"
          onClick={() => onNavigate("orders")}
        />
        <KpiCard
          label="Catalog Products"
          value={`${publishedProducts} / ${state.products.length}`}
          hint={`${lowOrOutCount} low or out of stock`}
          icon="box"
          tone="navy"
          onClick={() => onNavigate("products")}
        />
        <KpiCard
          label="Open Enquiries"
          value={String(openEnquiries)}
          hint={`${state.customers.length} customers · ${state.subscribers.length} subscribers`}
          icon="inbox"
          tone="amber"
          onClick={() => onNavigate("enquiries")}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          title="Order Pipeline"
          description="Live distribution across order stages"
          actions={
            <button type="button" onClick={() => onNavigate("orders")} className="text-xs font-bold text-primary hover:underline">
              Manage orders
            </button>
          }
        >
          <div className="space-y-3">
            {ORDER_STATUSES.map((status) => {
              const count = state.orders.filter((o) => o.status === status).length;
              const pct = state.orders.length > 0 ? Math.round((count / state.orders.length) * 100) : 0;
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-navy">
                    <span>{status}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface">
                    <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <div className="lg:col-span-2">
          <SectionCard
            title="Recent Orders"
            description="Latest storefront transactions"
            actions={
              <button type="button" onClick={() => onNavigate("orders")} className="text-xs font-bold text-primary hover:underline">
                View all
              </button>
            }
          >
            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No orders placed yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <th className="pb-3 pr-4">Order</th>
                      <th className="pb-3 pr-4">Customer</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Total</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-bold text-navy">{o.id}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{o.customer.name}</td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground">{fmtDate(o.createdAt)}</td>
                        <td className="py-3 pr-4 font-bold text-navy">{inr(o.total)}</td>
                        <td className="py-3">
                          <OrderStatusBadge status={o.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Recent Enquiries"
          description="Incoming customer and business messages"
          actions={
            <button type="button" onClick={() => onNavigate("enquiries")} className="text-xs font-bold text-primary hover:underline">
              Open inbox
            </button>
          }
        >
          {recentEnquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recentEnquiries.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy">{e.subject}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {e.name} · {e.type} · {fmtDate(e.createdAt)}
                    </p>
                  </div>
                  <EnquiryStatusBadge status={e.status} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Quick Shortcuts" description="Jump directly to common store tasks">
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => onNavigate("products")} className={`${btn.outline} justify-start rounded-xl px-4 py-3`}>
              <Icon name="plus" className="h-4 w-4 text-primary" /> Add or edit products
            </button>
            <button type="button" onClick={() => onNavigate("categories")} className={`${btn.outline} justify-start rounded-xl px-4 py-3`}>
              <Icon name="tag" className="h-4 w-4 text-primary" /> Manage categories
            </button>
            <button type="button" onClick={() => onNavigate("content")} className={`${btn.outline} justify-start rounded-xl px-4 py-3`}>
              <Icon name="home" className="h-4 w-4 text-primary" /> Edit homepage & manufacturing
            </button>
            <button type="button" onClick={() => onNavigate("company")} className={`${btn.outline} justify-start rounded-xl px-4 py-3`}>
              <Icon name="building" className="h-4 w-4 text-primary" /> Update company & social links
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

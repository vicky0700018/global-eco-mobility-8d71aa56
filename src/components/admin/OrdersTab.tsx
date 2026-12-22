import { useState } from "react";
import { Icon } from "@/components/icons";
import { btn, Confirm, Empty, Modal, SmartImage } from "@/components/kit";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/data/types";
import { fmtDate, inr } from "@/lib/pricing";
import { useStore } from "@/store/store";
import { OrderStatusBadge, SectionCard } from "./shared";

function parseOrderStatus(value: string): OrderStatus | null {
  return ORDER_STATUSES.find((s) => s === value) ?? null;
}

export function OrdersTab() {
  const { state, set, notify } = useStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Order | null>(null);

  const q = query.trim().toLowerCase();
  const list = state.orders
    .filter((o) => (!statusFilter ? true : o.status === statusFilter))
    .filter((o) => (!q ? true : `${o.id} ${o.customer.name} ${o.customer.email} ${o.customer.city}`.toLowerCase().includes(q)))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

  const updateStatus = (id: string, next: OrderStatus) => {
    set((s) => ({
      ...s,
      orders: s.orders.map((o) => (o.id === id ? { ...o, status: next } : o)),
    }));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status: next } : prev));
    notify(`Order ${id} marked as ${next}`);
  };

  const deleteOrder = () => {
    if (!confirmDelete) return;
    set((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== confirmDelete.id) }));
    notify("Order removed", "info");
    if (selected?.id === confirmDelete.id) setSelected(null);
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title={`Orders (${list.length})`}
        description="Track customer orders, inspect line items and update fulfilment status."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              className="field pl-9"
              placeholder="Search order ID, customer, email or city..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by order status">
            <option value="">All order statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {list.length === 0 ? (
          <div className="mt-6">
            <Empty icon="clipboard" title="No orders found" text="Orders placed through the storefront checkout appear here." />
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Items</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-bold text-navy">{o.id}</td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-navy">{o.customer.name}</p>
                      <p className="text-xs text-muted-foreground">{o.customer.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">
                      {o.items.reduce((n, item) => n + item.qty, 0)} items
                    </td>
                    <td className="py-3 pr-4 font-bold text-navy">{inr(o.total)}</td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{fmtDate(o.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <select
                        aria-label={`Status for order ${o.id}`}
                        className="field py-1.5 text-xs font-bold"
                        value={o.status}
                        onChange={(e) => {
                          const parsed = parseOrderStatus(e.target.value);
                          if (parsed) updateStatus(o.id, parsed);
                        }}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => setSelected(o)} className={btn.icon} aria-label={`Inspect order ${o.id}`}>
                          <Icon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(o)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-destructive transition hover:border-destructive"
                          aria-label={`Delete order ${o.id}`}
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? `Order ${selected.id}` : "Order"} wide>
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Placed on {fmtDate(selected.createdAt)}</p>
                <p className="mt-1 text-sm font-bold text-navy">Payment: {selected.payment}</p>
              </div>
              <div className="flex items-center gap-3">
                <OrderStatusBadge status={selected.status} />
                <select
                  aria-label="Update order status"
                  className="field w-auto py-1.5 text-xs font-bold"
                  value={selected.status}
                  onChange={(e) => {
                    const parsed = parseOrderStatus(e.target.value);
                    if (parsed) updateStatus(selected.id, parsed);
                  }}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-border p-4 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">Delivery Details</p>
              <p className="mt-2 font-bold text-navy">{selected.customer.name}</p>
              <p className="text-muted-foreground">
                {selected.customer.email}
                {selected.customer.phone ? ` · ${selected.customer.phone}` : ""}
              </p>
              <p className="mt-1 text-muted-foreground">
                {selected.customer.address}, {selected.customer.city}, {selected.customer.state} – {selected.customer.pin}
              </p>
            </div>

            <div className="divide-y divide-border rounded-2xl border border-border">
              {selected.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 p-3">
                  <div className="flex items-center gap-3">
                    <SmartImage src={item.image} alt={item.name} className="h-12 w-14 rounded-lg object-cover" />
                    <div>
                      <p className="text-sm font-bold text-navy">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {inr(item.price)} × {item.qty}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-navy">{inr(item.price * item.qty)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-2xl bg-surface p-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{inr(selected.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{inr(selected.shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold text-navy">
                <span>Total</span>
                <span>{inr(selected.total)}</span>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Confirm
        open={confirmDelete !== null}
        title="Delete order?"
        text={`Remove order ${confirmDelete?.id ?? ""} from demo history?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={deleteOrder}
      />
    </div>
  );
}

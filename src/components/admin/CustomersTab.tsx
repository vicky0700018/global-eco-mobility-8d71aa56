import { useState } from "react";
import { Icon } from "@/components/icons";
import { btn, Empty, Modal } from "@/components/kit";
import type { Customer } from "@/data/types";
import { fmtDate, inr } from "@/lib/pricing";
import { useStore } from "@/store/store";
import { OrderStatusBadge, SectionCard } from "./shared";

export function CustomersTab() {
  const { state, set, notify } = useStore();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const q = query.trim().toLowerCase();
  const customers = state.customers
    .filter((c) => (!q ? true : `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q)))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

  const customerOrders = (id: string) => state.orders.filter((o) => o.customerId === id);
  const customerSpend = (id: string) =>
    customerOrders(id)
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.total, 0);

  const removeSubscriber = (email: string) => {
    set((s) => ({ ...s, subscribers: s.subscribers.filter((x) => x !== email) }));
    notify("Subscriber removed", "info");
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title={`Registered Customers (${customers.length})`}
        description="Inspect registered storefront accounts, saved addresses and purchase history."
      >
        <div className="relative max-w-md">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="field pl-9"
            placeholder="Search customers by name, email or phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {customers.length === 0 ? (
          <div className="mt-6">
            <Empty icon="users" title="No customers found" text="Customers who register on the storefront appear here." />
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Phone</th>
                  <th className="pb-3 pr-4">Joined</th>
                  <th className="pb-3 pr-4">Orders</th>
                  <th className="pb-3 pr-4">Total Spend</th>
                  <th className="pb-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-navy">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{c.phone || "—"}</td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{fmtDate(c.createdAt)}</td>
                    <td className="py-3 pr-4 font-semibold text-navy">{customerOrders(c.id).length}</td>
                    <td className="py-3 pr-4 font-bold text-navy">{inr(customerSpend(c.id))}</td>
                    <td className="py-3 text-right">
                      <button type="button" onClick={() => setSelected(c)} className={btn.icon} aria-label={`View customer ${c.name}`}>
                        <Icon name="eye" className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title={`Newsletter Subscribers (${state.subscribers.length})`}
        description="Emails captured from the homepage newsletter subscription form."
      >
        {state.subscribers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No newsletter subscribers yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {state.subscribers.map((email) => (
              <li key={email} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-navy">
                <span>{email}</span>
                <button
                  type="button"
                  onClick={() => removeSubscriber(email)}
                  aria-label={`Remove subscriber ${email}`}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Icon name="x" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected ? selected.name : "Customer"} wide>
        {selected ? (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-2xl bg-surface p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</p>
                <p className="mt-1 font-semibold text-navy">{selected.email}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Phone</p>
                <p className="mt-1 font-semibold text-navy">{selected.phone || "Not provided"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Joined</p>
                <p className="mt-1 font-semibold text-navy">{fmtDate(selected.createdAt)}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy">Saved Addresses ({selected.addresses.length})</h3>
              {selected.addresses.length === 0 ? (
                <p className="mt-2 text-xs text-muted-foreground">No saved addresses.</p>
              ) : (
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {selected.addresses.map((a) => (
                    <div key={a.id} className="rounded-xl border border-border bg-surface p-3 text-xs">
                      <p className="font-bold text-navy">{a.label}</p>
                      <p className="mt-1 text-muted-foreground">
                        {a.line}, {a.city}, {a.state} – {a.pin}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy">Orders ({customerOrders(selected.id).length})</h3>
              {customerOrders(selected.id).length === 0 ? (
                <p className="mt-2 text-xs text-muted-foreground">No orders placed by this customer yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                  {customerOrders(selected.id).map((o) => (
                    <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <div>
                        <p className="font-bold text-navy">{o.id}</p>
                        <p className="text-xs text-muted-foreground">{fmtDate(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-navy">{inr(o.total)}</span>
                        <OrderStatusBadge status={o.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

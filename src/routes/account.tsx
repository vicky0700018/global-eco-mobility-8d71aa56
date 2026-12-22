import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Empty, Label, Modal } from "@/components/kit";
import type { Customer, Order } from "@/data/types";
import { fmtDate, inr } from "@/lib/pricing";
import { BRAND, seo } from "@/lib/seo";
import { uid, useStore } from "@/store/store";

export const Route = createFileRoute("/account")({
  head: () => seo(`My Account | ${BRAND}`, "Manage your demo profile, addresses and orders."),
  component: AccountPage,
});

const TABS = ["My Orders", "Profile", "Addresses"] as const;
const blankAddress = { label: "", line: "", city: "", state: "", pin: "" };

function AccountPage() {
  const { state, hydrated, set, notify } = useStore();
  const navigate = useNavigate();
  const customer = state.customers.find((c) => c.id === state.session.customerId);
  const [tab, setTab] = useState<(typeof TABS)[number]>("My Orders");
  const [view, setView] = useState<Order | null>(null);
  const [profile, setProfile] = useState({ name: "", email: "", phone: "" });
  const [address, setAddress] = useState(blankAddress);

  useEffect(() => {
    if (hydrated && !customer) void navigate({ to: "/login" });
  }, [hydrated, customer, navigate]);
  useEffect(() => {
    if (customer) setProfile({ name: customer.name, email: customer.email, phone: customer.phone });
  }, [customer]);

  if (!customer) return <div className="wrap py-24"><div className="skeleton mx-auto h-64 max-w-3xl rounded-3xl" aria-label="Loading account" /></div>;

  const orders = state.orders.filter((o) => o.customerId === customer.id);
  const patchCustomer = (fn: (c: Customer) => Customer) => set((s) => ({ ...s, customers: s.customers.map((c) => (c.id === customer.id ? fn(c) : c)) }));
  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) return notify("Please enter your name.", "error");
    patchCustomer((c) => ({ ...c, name: profile.name.trim(), email: profile.email.trim(), phone: profile.phone.trim() }));
    notify("Profile updated");
  };
  const addAddress = (e: FormEvent) => {
    e.preventDefault();
    if (address.line.trim().length < 5 || !address.city.trim() || !/^\d{6}$/.test(address.pin.trim())) return notify("Enter an address, city and 6-digit PIN code.", "error");
    patchCustomer((c) => ({ ...c, addresses: [...c.addresses, { id: uid("ADR"), label: address.label.trim() || "Address", line: address.line.trim(), city: address.city.trim(), state: address.state.trim(), pin: address.pin.trim() }] }));
    setAddress(blankAddress);
    notify("Address saved");
  };
  const logout = () => {
    set((s) => ({ ...s, session: { ...s.session, customerId: null } }));
    notify("You have been logged out", "info");
    void navigate({ to: "/" });
  };

  return (
    <div className="bg-surface">
      <div className="wrap py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">My Account</p>
            <h1 className="mt-2 text-3xl font-bold text-navy">Hello, {customer.name}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/wishlist" className={btn.outline}><Icon name="heart" className="h-4 w-4" /> Wishlist</Link>
            <Link to="/cart" className={btn.outline}><Icon name="cart" className="h-4 w-4" /> Cart</Link>
            <button type="button" onClick={logout} className={btn.dark}><Icon name="logout" className="h-4 w-4" /> Logout</button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-primary text-primary-foreground" : "border border-input bg-background text-navy hover:border-primary"}`}>{t}</button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-soft">
          {tab === "My Orders" ? (
            orders.length === 0 ? (
              <Empty icon="clipboard" title="No orders yet" text="Orders you place while signed in will appear here.">
                <Link to="/products" className={btn.primary}>Start Shopping</Link>
              </Empty>
            ) : (
              <ul className="divide-y divide-border">
                {orders.map((o) => (
                  <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-navy">{o.id}</p>
                      <p className="text-sm text-muted-foreground">{fmtDate(o.createdAt)} · {o.items.length} {o.items.length === 1 ? "item" : "items"} · {inr(o.total)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-primary">{o.status}</span>
                      <button type="button" className={btn.icon} aria-label={`View order ${o.id}`} onClick={() => setView(o)}><Icon name="eye" className="h-4 w-4" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : null}

          {tab === "Profile" ? (
            <form onSubmit={saveProfile} className="grid max-w-2xl gap-5 sm:grid-cols-2">
              <Label label="Full Name"><input className="field" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} /></Label>
              <Label label="Mobile Number"><input className="field" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} /></Label>
              <div className="sm:col-span-2"><Label label="Email"><input className="field" type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} /></Label></div>
              <div><button type="submit" className={btn.primary}>Save Profile</button></div>
            </form>
          ) : null}

          {tab === "Addresses" ? (
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h2 className="text-lg font-bold text-navy">Saved addresses</h2>
                {customer.addresses.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No saved addresses yet.</p> : null}
                <ul className="mt-4 space-y-3">
                  {customer.addresses.map((a) => (
                    <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl border border-border bg-surface p-4">
                      <div className="min-w-0 text-sm">
                        <p className="font-bold text-navy">{a.label}</p>
                        <p className="text-muted-foreground">{a.line}, {a.city}, {a.state} {a.pin}</p>
                      </div>
                      <button type="button" className={btn.icon} aria-label={`Delete address ${a.label}`} onClick={() => { patchCustomer((c) => ({ ...c, addresses: c.addresses.filter((x) => x.id !== a.id) })); notify("Address removed", "info"); }}><Icon name="trash" className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              </div>
              <form onSubmit={addAddress} noValidate className="grid gap-4 sm:grid-cols-2">
                <h2 className="text-lg font-bold text-navy sm:col-span-2">Add an address</h2>
                <Label label="Label"><input className="field" placeholder="Home, Office…" value={address.label} onChange={(e) => setAddress((a) => ({ ...a, label: e.target.value }))} /></Label>
                <Label label="PIN Code"><input className="field" inputMode="numeric" value={address.pin} onChange={(e) => setAddress((a) => ({ ...a, pin: e.target.value }))} /></Label>
                <div className="sm:col-span-2"><Label label="Address"><input className="field" value={address.line} onChange={(e) => setAddress((a) => ({ ...a, line: e.target.value }))} /></Label></div>
                <Label label="City"><input className="field" value={address.city} onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))} /></Label>
                <Label label="State"><input className="field" value={address.state} onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))} /></Label>
                <div><button type="submit" className={btn.primary}>Save Address</button></div>
              </form>
            </div>
          ) : null}
        </div>
      </div>

      <Modal open={view !== null} onClose={() => setView(null)} title={`Order ${view?.id ?? ""}`}>
        {view ? (
          <div className="space-y-4 text-sm">
            <p className="text-muted-foreground">{fmtDate(view.createdAt)} · {view.payment} · <span className="font-bold text-primary">{view.status}</span></p>
            <ul className="divide-y divide-border border-y border-border">
              {view.items.map((it) => (
                <li key={it.productId} className="flex justify-between gap-4 py-3"><span className="text-navy">{it.name} × {it.qty}</span><span className="font-bold text-navy">{inr(it.price * it.qty)}</span></li>
              ))}
            </ul>
            <dl className="space-y-1.5">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-bold text-navy">{inr(view.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Shipping (demo)</dt><dd className="font-bold text-navy">{inr(view.shipping)}</dd></div>
              <div className="flex justify-between text-base"><dt className="font-bold text-navy">Total</dt><dd className="font-extrabold text-navy">{inr(view.total)}</dd></div>
            </dl>
            <p className="rounded-xl bg-surface p-3 text-muted-foreground">Deliver to: {view.customer.address}, {view.customer.city}, {view.customer.state} {view.customer.pin}</p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

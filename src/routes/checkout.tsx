import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, DemoNote, Empty, Label, SmartImage } from "@/components/kit";
import type { Order } from "@/data/types";
import { inr, salePrice, shippingFor } from "@/lib/pricing";
import { BRAND, seo } from "@/lib/seo";
import { uid, useStore } from "@/store/store";

export const Route = createFileRoute("/checkout")({
  head: () => seo(`Checkout | ${BRAND}`, "Demo checkout for the Global Eco Mobility catalogue. No real payment is taken."),
  component: CheckoutPage,
});

const PAYMENTS = ["Cash on Delivery (demo)", "UPI (demo)", "Online Payment (demo)"];
const blank = { name: "", phone: "", email: "", address: "", city: "", state: "", pin: "" };

function CheckoutPage() {
  const { state, hydrated, set } = useStore();
  const [form, setForm] = useState(blank);
  const [payment, setPayment] = useState(PAYMENTS[0] ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placed, setPlaced] = useState<Order | null>(null);
  const customer = state.customers.find((c) => c.id === state.session.customerId);

  useEffect(() => {
    if (!hydrated || !customer) return;
    const a = customer.addresses[0];
    setForm((f) => (f.name || f.email ? f : { name: customer.name, phone: customer.phone, email: customer.email, address: a?.line ?? "", city: a?.city ?? "", state: a?.state ?? "", pin: a?.pin ?? "" }));
  }, [hydrated, customer]);

  const lines = state.cart.flatMap((l) => {
    const product = state.products.find((p) => p.id === l.productId);
    return product ? [{ product, qty: l.qty }] : [];
  });
  const subtotal = lines.reduce((n, l) => n + salePrice(l.product) * l.qty, 0);
  const shipping = shippingFor(subtotal);
  const up = (k: keyof typeof blank) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (form.name.trim().length < 2) err["name"] = "Enter your name.";
    if (!/^\d{10}$/.test(form.phone.trim())) err["phone"] = "Enter a 10-digit mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err["email"] = "Enter a valid email.";
    if (form.address.trim().length < 5) err["address"] = "Enter your delivery address.";
    if (!form.city.trim()) err["city"] = "Enter your city.";
    if (!form.state.trim()) err["state"] = "Enter your state.";
    if (!/^\d{6}$/.test(form.pin.trim())) err["pin"] = "Enter a 6-digit PIN code.";
    setErrors(err);
    if (Object.keys(err).length > 0 || lines.length === 0) return;
    const order: Order = {
      id: uid("GEM"),
      customerId: state.session.customerId,
      customer: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), address: form.address.trim(), city: form.city.trim(), state: form.state.trim(), pin: form.pin.trim() },
      items: lines.map(({ product, qty }) => ({ productId: product.id, name: product.name, price: salePrice(product), qty, image: product.images[0] ?? "" })),
      subtotal,
      shipping,
      total: subtotal + shipping,
      payment,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ ...s, orders: [order, ...s.orders], cart: [] }));
    setPlaced(order);
    window.scrollTo({ top: 0 });
  };
  const errText = (k: string) => (errors[k] ? <span className="mt-1 block text-xs font-semibold text-destructive">{errors[k]}</span> : null);

  if (placed) {
    return (
      <div className="bg-surface">
        <div className="wrap py-16">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
            <div className="bg-brand px-8 py-10 text-center text-white">
              <span className="mx-auto flex h-16 w-16 animate-fade-up items-center justify-center rounded-full bg-white text-eco"><Icon name="check" className="h-8 w-8" /></span>
              <h1 className="mt-5 text-3xl font-bold">Demo order placed</h1>
              <p className="mt-2 text-white/90">Thank you, {placed.customer.name}. No payment was taken – this is a demonstration.</p>
            </div>
            <div className="p-8">
              <dl className="grid gap-4 sm:grid-cols-3">
                <div><dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Order ID</dt><dd className="mt-1 font-extrabold text-navy" data-testid="order-id">{placed.id}</dd></div>
                <div><dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Payment</dt><dd className="mt-1 font-bold text-navy">{placed.payment}</dd></div>
                <div><dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total</dt><dd className="mt-1 font-extrabold text-navy">{inr(placed.total)}</dd></div>
              </dl>
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {placed.items.map((it) => (
                  <li key={it.productId} className="flex justify-between gap-4 py-3 text-sm"><span className="text-navy">{it.name} × {it.qty}</span><span className="font-bold text-navy">{inr(it.price * it.qty)}</span></li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/products" className={btn.primary}>Continue Shopping</Link>
                <Link to="/account" className={btn.outline}>View My Orders</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface">
      <div className="wrap py-12">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">Checkout</h1>
        <div className="mt-4"><DemoNote>This checkout is a frontend demonstration. No real payment is processed and no order is actually dispatched.</DemoNote></div>
        {lines.length === 0 ? (
          <div className="py-14">
            <Empty icon="cart" title="Nothing to check out" text="Add products to your cart first.">
              <Link to="/products" className={btn.primary}>Browse Products</Link>
            </Empty>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_24rem]">
            <div className="space-y-6">
              <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <legend className="px-2 text-lg font-bold text-navy">Delivery details</legend>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Label label="Customer Name"><input className="field" value={form.name} onChange={up("name")} autoComplete="name" />{errText("name")}</Label>
                  <Label label="Mobile Number"><input className="field" inputMode="numeric" value={form.phone} onChange={up("phone")} autoComplete="tel" />{errText("phone")}</Label>
                  <div className="sm:col-span-2"><Label label="Email"><input className="field" type="email" value={form.email} onChange={up("email")} autoComplete="email" />{errText("email")}</Label></div>
                  <div className="sm:col-span-2"><Label label="Delivery Address"><textarea className="field min-h-24" value={form.address} onChange={up("address")} autoComplete="street-address" />{errText("address")}</Label></div>
                  <Label label="City"><input className="field" value={form.city} onChange={up("city")} />{errText("city")}</Label>
                  <Label label="State"><input className="field" value={form.state} onChange={up("state")} />{errText("state")}</Label>
                  <Label label="PIN Code"><input className="field" inputMode="numeric" value={form.pin} onChange={up("pin")} autoComplete="postal-code" />{errText("pin")}</Label>
                </div>
              </fieldset>
              <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <legend className="px-2 text-lg font-bold text-navy">Payment method (demo)</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {PAYMENTS.map((p) => (
                    <label key={p} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 text-sm font-bold transition ${payment === p ? "border-primary bg-accent text-navy" : "border-border text-muted-foreground hover:border-input"}`}>
                      <input type="radio" name="payment" className="h-4 w-4 accent-primary" checked={payment === p} onChange={() => setPayment(p)} />
                      {p}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-soft lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-navy">Order Summary</h2>
              <ul className="mt-5 space-y-4">
                {lines.map(({ product, qty }) => (
                  <li key={product.id} className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-3">
                    <SmartImage src={product.images[0] ?? ""} alt="" className="aspect-square w-full rounded-lg object-cover" />
                    <span className="min-w-0"><span className="block truncate text-sm font-bold text-navy">{product.name}</span><span className="text-xs text-muted-foreground">Qty {qty}</span></span>
                    <span className="text-sm font-bold text-navy">{inr(salePrice(product) * qty)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-bold text-navy">{inr(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping Charges (demo)</dt><dd className="font-bold text-navy">{inr(shipping)}</dd></div>
                <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-bold text-navy">Total Amount</dt><dd className="font-extrabold text-navy">{inr(subtotal + shipping)}</dd></div>
              </dl>
              <button type="submit" className={`${btn.primary} mt-6 w-full`}>Place Demo Order</button>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "@/components/icons";
import { btn, Empty, SmartImage } from "@/components/kit";
import { inr, salePrice, shippingFor } from "@/lib/pricing";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/cart")({
  head: () => seo(`Shopping Cart | ${BRAND}`, "Review the products in your cart, update quantities and proceed to the demo checkout."),
  component: CartPage,
});

function CartPage() {
  const { state, setQty } = useStore();
  const lines = state.cart.flatMap((l) => {
    const product = state.products.find((p) => p.id === l.productId);
    return product ? [{ product, qty: l.qty }] : [];
  });
  const subtotal = lines.reduce((n, l) => n + salePrice(l.product) * l.qty, 0);
  const shipping = shippingFor(subtotal);

  return (
    <div className="bg-surface">
      <div className="wrap py-12">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">Shopping Cart</h1>
        {lines.length === 0 ? (
          <div className="py-14">
            <Empty icon="cart" title="Your cart is empty" text="Browse the catalogue and add products to get started.">
              <Link to="/products" className={btn.primary}>Continue Shopping</Link>
            </Empty>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
            <ul className="space-y-4">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center">
                  <Link to="/products/$id" params={{ id: product.id }}>
                    <SmartImage src={product.images[0] ?? ""} alt={product.name} className="aspect-[4/3] w-full rounded-xl object-cover" />
                  </Link>
                  <div className="min-w-0">
                    <Link to="/products/$id" params={{ id: product.id }} className="block truncate font-bold text-navy hover:text-primary">{product.name}</Link>
                    <p className="mt-1 text-sm text-muted-foreground">{inr(salePrice(product))} each</p>
                    <button type="button" onClick={() => setQty(product.id, 0)} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-destructive hover:underline">
                      <Icon name="trash" className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-6 sm:col-span-1">
                    <div className="flex items-center rounded-full border border-input" role="group" aria-label={`Quantity for ${product.name}`}>
                      <button type="button" aria-label="Decrease quantity" className="flex h-10 w-10 items-center justify-center text-navy" onClick={() => setQty(product.id, qty - 1)}><Icon name="minus" className="h-4 w-4" /></button>
                      <span className="w-8 text-center text-sm font-extrabold text-navy">{qty}</span>
                      <button type="button" aria-label="Increase quantity" className="flex h-10 w-10 items-center justify-center text-navy" onClick={() => setQty(product.id, qty + 1)}><Icon name="plus" className="h-4 w-4" /></button>
                    </div>
                    <p className="w-28 text-right text-lg font-extrabold text-navy">{inr(salePrice(product) * qty)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-soft lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-navy">Order Summary</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-bold text-navy">{inr(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping (demo)</dt><dd className="font-bold text-navy">{inr(shipping)}</dd></div>
                <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-bold text-navy">Estimated Total</dt><dd className="font-extrabold text-navy">{inr(subtotal + shipping)}</dd></div>
              </dl>
              <Link to="/checkout" className={`${btn.primary} mt-6 w-full`}>Proceed to Checkout</Link>
              <Link to="/products" className={`${btn.outline} mt-3 w-full`}>Continue Shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

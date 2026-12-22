import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { btn, DemoNote, Empty, SmartImage } from "@/components/kit";
import { ProductCard, StockBadge } from "@/components/site/ProductCard";
import { seed } from "@/data/seed";
import { inr, salePrice } from "@/lib/pricing";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/products/$id")({
  head: ({ params }) => {
    const p = seed.products.find((x) => x.id === params.id);
    return seo(`${p?.name ?? "Product details"} | ${BRAND}`, p?.short ?? "Product details from the demo catalogue of Global Eco Mobility Technologies LLP.");
  },
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { state, hydrated, addToCart, toggleWishlist } = useStore();
  const navigate = useNavigate();
  const product = state.products.find((p) => p.id === id && p.published);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  useEffect(() => {
    setActive(0);
    setQty(1);
  }, [id]);

  if (!product) {
    return (
      <div className="wrap py-24">
        {hydrated ? (
          <Empty icon="box" title="Product not found" text="This product may have been removed or unpublished.">
            <Link to="/products" className={btn.primary}>Back to Products</Link>
          </Empty>
        ) : (
          <div className="skeleton mx-auto h-96 max-w-5xl rounded-3xl" aria-label="Loading product" />
        )}
      </div>
    );
  }
  const category = state.categories.find((c) => c.id === product.categoryId);
  const price = salePrice(product);
  const wished = state.wishlist.includes(product.id);
  const related = state.products.filter((p) => p.published && p.id !== product.id && p.categoryId === product.categoryId);
  const others = state.products.filter((p) => p.published && p.id !== product.id && p.categoryId !== product.categoryId);
  const relatedList = [...related, ...others].slice(0, 4);
  const out = product.stock === "out";

  return (
    <div className="bg-surface">
      <div className="wrap py-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link>
          <Icon name="chevronRight" className="h-3.5 w-3.5" />
          <Link to="/products" className="hover:text-primary">Products</Link>
          <Icon name="chevronRight" className="h-3.5 w-3.5" />
          <span className="font-semibold text-navy">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
              <SmartImage key={product.images[active] ?? "none"} src={product.images[active] ?? ""} alt={`${product.name} – image ${active + 1}`} eager className="aspect-[4/3] w-full object-cover" />
            </div>
            {product.images.length > 1 ? (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {product.images.map((src, i) => (
                  <button key={src + i} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} aria-pressed={active === i} className={`overflow-hidden rounded-xl border-2 transition ${active === i ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}>
                    <SmartImage src={src} alt="" className="aspect-[4/3] w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/products" search={{ category: product.categoryId }} className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary hover:underline">{category?.name ?? "Uncategorised"}</Link>
              <StockBadge stock={product.stock} />
            </div>
            <h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">{product.name}</h1>
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-navy">{inr(price)}</span>
              {price < product.price ? (
                <>
                  <span className="text-lg text-muted-foreground line-through">{inr(product.price)}</span>
                  <span className="rounded-full bg-eco/15 px-3 py-1 text-xs font-bold text-eco">Save {inr(product.price - price)}</span>
                </>
              ) : null}
            </div>
            <div className="mt-4"><DemoNote>Price and specifications are illustrative demo information until verified by the business.</DemoNote></div>
            <p className="mt-6 leading-relaxed text-muted-foreground">{product.description}</p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-input bg-background" role="group" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" className="flex h-11 w-11 items-center justify-center text-navy disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty((n) => Math.max(1, n - 1))}><Icon name="minus" className="h-4 w-4" /></button>
                <span className="w-10 text-center text-sm font-extrabold text-navy" aria-live="polite">{qty}</span>
                <button type="button" aria-label="Increase quantity" className="flex h-11 w-11 items-center justify-center text-navy" onClick={() => setQty((n) => n + 1)}><Icon name="plus" className="h-4 w-4" /></button>
              </div>
              <button type="button" disabled={out} onClick={() => addToCart(product.id, qty)} className={btn.primary}><Icon name="cart" className="h-4 w-4" /> Add to Cart</button>
              <button type="button" disabled={out} onClick={() => { addToCart(product.id, qty); void navigate({ to: "/checkout" }); }} className={`${btn.dark} disabled:cursor-not-allowed disabled:opacity-50`}>Buy Now</button>
              <button type="button" onClick={() => toggleWishlist(product.id)} aria-pressed={wished} className={`${btn.outline} ${wished ? "border-destructive text-destructive" : ""}`}>
                <Icon name="heart" className="h-4 w-4" filled={wished} /> {wished ? "Saved" : "Wishlist"}
              </button>
            </div>
            {out ? <p className="mt-3 text-sm font-semibold text-destructive">This product is currently out of stock.</p> : null}

            <h2 className="mt-10 text-lg font-bold text-navy">Specifications <span className="text-xs font-semibold text-muted-foreground">(illustrative)</span></h2>
            {product.specs.length > 0 ? (
              <dl className="mt-4 overflow-hidden rounded-2xl border border-border">
                {product.specs.map((s, i) => (
                  <div key={s.label + i} className={`grid grid-cols-[10rem_1fr] gap-4 px-5 py-3 text-sm ${i % 2 === 0 ? "bg-card" : "bg-surface"}`}>
                    <dt className="font-bold text-navy">{s.label}</dt>
                    <dd className="text-muted-foreground">{s.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">Specifications will be added soon.</p>
            )}
          </div>
        </div>

        {relatedList.length > 0 ? (
          <section className="mt-20 pb-10">
            <h2 className="text-2xl font-bold text-navy">Related Products</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedList.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

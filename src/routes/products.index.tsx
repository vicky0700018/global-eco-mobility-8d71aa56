import { createFileRoute } from "@tanstack/react-router";
import { Icon } from "@/components/icons";
import { btn, DemoNote, Empty, PageHero } from "@/components/kit";
import { ProductCard } from "@/components/site/ProductCard";
import { inr, salePrice } from "@/lib/pricing";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

type ProductSearch = { q?: string; category?: string; sort?: string; stock?: string; max?: number; featured?: boolean };

function parseSearch(s: Record<string, unknown>): ProductSearch {
  const out: ProductSearch = {};
  const str = (k: string) => {
    const v = s[k];
    return typeof v === "string" && v.trim() ? v.trim() : null;
  };
  const q = str("q");
  if (q) out.q = q;
  const category = str("category");
  if (category) out.category = category;
  const sort = str("sort");
  if (sort) out.sort = sort;
  const stock = str("stock");
  if (stock) out.stock = stock;
  const max = Number(s["max"]);
  if (Number.isFinite(max) && max > 0) out.max = max;
  if (s["featured"] === true || s["featured"] === "true") out.featured = true;
  return out;
}

export const Route = createFileRoute("/products/")({
  validateSearch: parseSearch,
  head: () => seo(`Products | ${BRAND}`, "Browse the demo catalogue of electric two-wheelers, three-wheelers, cargo vehicles, EV components, batteries and mobility equipment."),
  component: ProductsPage,
});

function ProductsPage() {
  const { state } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const patch = (p: Record<string, unknown>) => void navigate({ to: ".", search: (prev) => parseSearch({ ...prev, ...p }), replace: true, resetScroll: false });

  const categories = state.categories.filter((c) => c.enabled);
  const all = state.products.filter((p) => p.published && categories.some((c) => c.id === p.categoryId));
  const ceiling = Math.max(1000, ...all.map(salePrice));
  const max = Math.min(search.max ?? ceiling, ceiling);
  const q = (search.q ?? "").toLowerCase();
  const sort = search.sort ?? "latest";

  const list = all
    .filter((p) => !search.category || p.categoryId === search.category)
    .filter((p) => !q || `${p.name} ${p.short} ${p.description}`.toLowerCase().includes(q))
    .filter((p) => salePrice(p) <= max)
    .filter((p) => (search.stock === "available" ? p.stock !== "out" : search.stock === "out" ? p.stock === "out" : true))
    .filter((p) => !search.featured || p.featured)
    .sort((a, b) => (sort === "price-asc" ? salePrice(a) - salePrice(b) : sort === "price-desc" ? salePrice(b) - salePrice(a) : b.createdAt.localeCompare(a.createdAt)));

  const chip = (active: boolean) => `rounded-full px-4 py-2 text-sm font-bold transition ${active ? "bg-primary text-primary-foreground shadow-soft" : "border border-input bg-background text-navy hover:border-primary hover:text-primary"}`;
  const hasFilters = Object.keys(search).length > 0;

  return (
    <>
      <PageHero eyebrow="Product Catalogue" title="Electric mobility, ready to explore" text="Vehicles, components and accessories in one place. This is an illustrative demo catalogue." image="/images/scooter-sport.jpg" />
      <section className="py-14">
        <div className="wrap">
          <DemoNote>Products, prices and specifications are illustrative demo information until verified by the business.</DemoNote>

          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className={chip(!search.category)} onClick={() => patch({ category: "" })}>All</button>
            {categories.map((c) => (
              <button key={c.id} type="button" className={chip(search.category === c.id)} onClick={() => patch({ category: c.id })}>{c.name}</button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr_auto] lg:items-end">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy">Search</span>
              <span className="relative block">
                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input className="field pl-9" placeholder="Search products" value={search.q ?? ""} onChange={(e) => patch({ q: e.target.value })} />
              </span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy">Sort by</span>
              <select className="field" value={sort} onChange={(e) => patch({ sort: e.target.value === "latest" ? "" : e.target.value })}>
                <option value="latest">Latest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy">Availability</span>
              <select className="field" value={search.stock ?? ""} onChange={(e) => patch({ stock: e.target.value })}>
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="out">Out of Stock</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 flex justify-between text-xs font-bold uppercase tracking-wide text-navy">
                <span>Max price</span>
                <span className="text-primary">{inr(max)}</span>
              </span>
              <input type="range" min={1000} max={ceiling} step={1000} value={max} onChange={(e) => patch({ max: Number(e.target.value) >= ceiling ? "" : Number(e.target.value) })} className="h-10 w-full accent-primary" aria-label="Maximum price" />
            </label>
            <label className="flex h-11 items-center gap-2 text-sm font-bold text-navy">
              <input type="checkbox" className="h-4 w-4 accent-primary" checked={search.featured === true} onChange={(e) => patch({ featured: e.target.checked ? true : "" })} />
              Featured only
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">{list.length} {list.length === 1 ? "product" : "products"} found</p>
            {hasFilters ? (
              <button type="button" className="text-sm font-bold text-primary hover:underline" onClick={() => void navigate({ to: ".", search: {}, replace: true, resetScroll: false })}>Clear all filters</button>
            ) : null}
          </div>

          {list.length === 0 ? (
            <div className="mt-10">
              <Empty icon="search" title="No products match your filters" text="Try a different search, category or price range.">
                <button type="button" className={btn.primary} onClick={() => void navigate({ to: ".", search: {}, replace: true })}>Clear filters</button>
              </Empty>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

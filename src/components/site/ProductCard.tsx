import { Link } from "@tanstack/react-router";
import type { Product } from "@/data/types";
import { inr, salePrice, stockLabel } from "@/lib/pricing";
import { useStore } from "@/store/store";
import { Icon } from "../icons";
import { SmartImage } from "../kit";

export function StockBadge({ stock }: { stock: Product["stock"] }) {
  const tone = stock === "in" ? "bg-eco/15 text-eco" : stock === "low" ? "bg-chart-4/25 text-navy" : "bg-destructive/10 text-destructive";
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{stockLabel[stock]}</span>;
}

export function ProductCard({ product }: { product: Product }) {
  const { state, addToCart, toggleWishlist } = useStore();
  const category = state.categories.find((c) => c.id === product.categoryId);
  const wished = state.wishlist.includes(product.id);
  const price = salePrice(product);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <Link to="/products/$id" params={{ id: product.id }} aria-label={`View ${product.name}`}>
          <SmartImage src={product.images[0] ?? ""} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.featured ? <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">Featured</span> : null}
          {price < product.price ? <span className="rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold text-white">Offer</span> : null}
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wished}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-soft transition hover:scale-110 ${wished ? "text-destructive" : "text-navy"}`}
        >
          <Icon name="heart" className="h-4 w-4" filled={wished} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-bold uppercase tracking-wider text-primary">{category?.name ?? "Uncategorised"}</span>
          <StockBadge stock={product.stock} />
        </div>
        <h3 className="mt-2 text-lg font-bold text-navy">
          <Link to="/products/$id" params={{ id: product.id }} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.short}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-extrabold text-navy">{inr(price)}</span>
          {price < product.price ? <span className="text-sm text-muted-foreground line-through">{inr(product.price)}</span> : null}
          <span className="ml-auto text-[10px] font-semibold uppercase text-muted-foreground">Demo price</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            to="/products/$id"
            params={{ id: product.id }}
            className="inline-flex items-center justify-center rounded-full border border-input px-3 py-2.5 text-xs font-bold text-navy transition hover:border-primary hover:text-primary"
          >
            View Details
          </Link>
          <button
            type="button"
            disabled={product.stock === "out"}
            onClick={() => addToCart(product.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="cart" className="h-4 w-4" />
            {product.stock === "out" ? "Unavailable" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
